"use client";

import { useState, useMemo, useEffect, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  ExternalLink,
  Lock,
  LogOut,
  RotateCcw,
  Save,
  Truck,
  X,
  Clock,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import type { Material } from "@/lib/materials";

interface OwnerDashboardProps {
  initialMaterials: Material[];
  initialAuthenticated: boolean;
}

interface DraftEntry {
  price: string;
  unit: string;
}

interface ToastState {
  type: "success" | "error";
  message: string;
}

const inrFormatter = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 2,
});

function buildDrafts(materials: Material[]): Record<string, DraftEntry> {
  const drafts: Record<string, DraftEntry> = {};
  for (const m of materials) {
    drafts[m.id] = {
      price: String(m.price),
      unit: m.unit,
    };
  }
  return drafts;
}

function formatPricePreview(rawPrice: string, rawUnit: string): string | null {
  const num = Number(rawPrice);
  const unit = rawUnit.trim();
  if (!rawPrice.trim() || !Number.isFinite(num) || num <= 0 || !unit) {
    return null;
  }
  return `₹${inrFormatter.format(num)} / ${unit}`;
}

function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

export default function OwnerDashboard({
  initialMaterials,
  initialAuthenticated,
}: OwnerDashboardProps) {
  const router = useRouter();

  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [materials, setMaterials] = useState<Material[]>(initialMaterials);
  const [drafts, setDrafts] = useState<Record<string, DraftEntry>>(() =>
    buildDrafts(initialMaterials)
  );

  // Login form state
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Dashboard action state
  const [isSaving, setIsSaving] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  // Sync if server refreshes initialMaterials
  useEffect(() => {
    setMaterials(initialMaterials);
    setDrafts(buildDrafts(initialMaterials));
  }, [initialMaterials]);

  useEffect(() => {
    setAuthenticated(initialAuthenticated);
  }, [initialAuthenticated]);

  // Auto-dismiss success toast
  useEffect(() => {
    if (!toast || toast.type !== "success") return;
    const timer = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(timer);
  }, [toast]);

  const dirtyIds = useMemo(() => {
    const set = new Set<string>();
    for (const m of materials) {
      const draft = drafts[m.id];
      if (!draft) continue;
      const numericPrice = Number(draft.price);
      const priceChanged =
        !draft.price.trim() ||
        !Number.isFinite(numericPrice) ||
        numericPrice !== m.price;
      const unitChanged = draft.unit.trim() !== m.unit;
      if (priceChanged || unitChanged) {
        set.add(m.id);
      }
    }
    return set;
  }, [materials, drafts]);

  const validationErrors = useMemo(() => {
    const errs: Record<string, { price?: string; unit?: string }> = {};
    for (const m of materials) {
      const draft = drafts[m.id];
      if (!draft) continue;
      const num = Number(draft.price);
      const rowErr: { price?: string; unit?: string } = {};
      if (!draft.price.trim() || !Number.isFinite(num) || num <= 0) {
        rowErr.price = "Enter a positive price";
      }
      if (!draft.unit.trim()) {
        rowErr.unit = "Unit is required";
      }
      if (rowErr.price || rowErr.unit) {
        errs[m.id] = rowErr;
      }
    }
    return errs;
  }, [materials, drafts]);

  const hasDirtyChanges = dirtyIds.size > 0;
  const hasValidationErrors = Object.keys(validationErrors).length > 0;

  async function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoginError(null);

    if (!password) {
      setLoginError("Please enter the owner password.");
      return;
    }

    setIsLoggingIn(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = (await res.json().catch(() => null)) as {
        error?: string;
      } | null;

      if (!res.ok) {
        setLoginError(data?.error || "Invalid password. Please try again.");
        return;
      }

      setPassword("");
      setShowPassword(false);
      setLoginError(null);
      setAuthenticated(true);
      setToast({
        type: "success",
        message: "Signed in to SSM Owner Dashboard.",
      });
      router.refresh();
    } catch {
      setLoginError("Network error. Please check your connection and try again.");
    } finally {
      setIsLoggingIn(false);
    }
  }

  async function handleLogout() {
    setIsLoggingOut(true);
    setToast(null);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setAuthenticated(false);
      setDrafts(buildDrafts(materials));
      setPassword("");
      setLoginError(null);
      router.refresh();
    } catch {
      setToast({
        type: "error",
        message: "Failed to log out. Please try again.",
      });
    } finally {
      setIsLoggingOut(false);
    }
  }

  function updateDraft(id: string, field: keyof DraftEntry, value: string) {
    setDrafts((prev) => ({
      ...prev,
      [id]: {
        price: prev[id]?.price ?? "",
        unit: prev[id]?.unit ?? "",
        [field]: value,
      },
    }));
  }

  function handleReset() {
    setDrafts(buildDrafts(materials));
    setToast(null);
  }

  async function handleSaveAll() {
    setToast(null);

    if (hasValidationErrors) {
      setToast({
        type: "error",
        message: "Please fix the highlighted price or unit fields before saving.",
      });
      return;
    }

    const updates = materials.map((m) => ({
      id: m.id,
      price: Number(drafts[m.id].price),
      unit: drafts[m.id].unit.trim(),
    }));

    setIsSaving(true);
    try {
      const res = await fetch("/api/materials", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ updates }),
      });

      const data = (await res.json().catch(() => null)) as
        | Material[]
        | { error?: string }
        | null;

      if (res.status === 401) {
        setAuthenticated(false);
        setLoginError("Your session expired. Please sign in again.");
        setToast(null);
        router.refresh();
        return;
      }

      if (!res.ok) {
        const msg =
          data && !Array.isArray(data) && data.error
            ? data.error
            : "Failed to save prices. Please try again.";
        setToast({ type: "error", message: msg });
        return;
      }

      if (Array.isArray(data)) {
        setMaterials(data);
        setDrafts(buildDrafts(data));
      }

      setToast({
        type: "success",
        message: "All material prices updated and published live.",
      });
      router.refresh();
    } catch {
      setToast({
        type: "error",
        message: "Network error while saving prices. Please try again.",
      });
    } finally {
      setIsSaving(false);
    }
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-[#F3F4F6] text-neutral-900 flex flex-col">
        {/* Subtle top gold accent stripe */}
        <div className="h-1 w-full bg-gradient-to-r from-[#B8860B] via-[#D4AF37] to-[#E5C158]" />

        <div className="flex-1 flex items-center justify-center px-4 py-12 relative overflow-hidden">
          {/* Background grid texture */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.45]"
            style={{
              backgroundImage:
                "linear-gradient(to right, #e5e7eb 1px, transparent 1px), linear-gradient(to bottom, #e5e7eb 1px, transparent 1px)",
              backgroundSize: "40px 40px",
            }}
          />

          <div className="relative w-full max-w-md">
            {/* Brand Header */}
            <div className="flex flex-col items-center text-center mb-8">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#FAF6E8] border border-[#D4AF37]/40 text-[#9A7209] mb-4 shadow-md shadow-[#D4AF37]/10">
                <Lock className="h-7 w-7" />
              </div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9A7209] mb-1.5">
                SSM Transport
              </p>
              <h1 className="font-display text-3xl font-bold tracking-tight text-neutral-900">
                Owner Login
              </h1>
              <p className="mt-2 text-sm text-neutral-600 max-w-xs">
                Enter your owner password to manage live bulk pricing for
                materials.
              </p>
            </div>

            {/* Login Card */}
            <div className="rounded-2xl bg-white border border-neutral-200 p-6 sm:p-8 shadow-xl shadow-neutral-900/5">
              <form onSubmit={handleLogin} className="space-y-5" noValidate>
                <div>
                  <label
                    htmlFor="owner-password"
                    className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-2"
                  >
                    Owner Password
                  </label>
                  <div className="relative">
                    <input
                      id="owner-password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (loginError) setLoginError(null);
                      }}
                      autoComplete="current-password"
                      autoFocus
                      placeholder="Enter password"
                      className={`w-full rounded-lg bg-[#F9FAFB] border px-4 py-3 pr-11 text-sm text-neutral-900 placeholder:text-neutral-400 outline-none transition-colors ${
                        loginError
                          ? "border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/20"
                          : "border-neutral-300 focus:border-[#D4AF37] focus:bg-white focus:ring-2 focus:ring-[#D4AF37]/25"
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-[#9A7209] transition-colors cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4.5 w-4.5" />
                      ) : (
                        <Eye className="h-4.5 w-4.5" />
                      )}
                    </button>
                  </div>
                </div>

                {loginError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm text-red-700"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-500" />
                    <span>{loginError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoggingIn}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#D4AF37] hover:bg-[#C59B27] disabled:bg-[#D4AF37]/60 disabled:cursor-not-allowed px-4 py-3 text-sm font-bold text-neutral-950 transition-colors cursor-pointer shadow-md shadow-[#D4AF37]/20"
                >
                  {isLoggingIn ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Signing In...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="h-4 w-4" />
                      <span>Sign In to Dashboard</span>
                    </>
                  )}
                </button>
              </form>

              <div className="mt-6 pt-5 border-t border-neutral-200 flex justify-center">
                <Link
                  href="/"
                  className="inline-flex items-center gap-2 text-sm font-medium text-neutral-500 hover:text-[#9A7209] transition-colors"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Back to Public Website</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F3F4F6] text-neutral-900 flex flex-col">
      {/* Accent bar */}
      <div className="h-1 w-full bg-gradient-to-r from-[#B8860B] via-[#D4AF37] to-[#E5C158]" />

      {/* Top Header */}
      <header className="sticky top-0 z-30 border-b border-neutral-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#D4AF37] text-neutral-950 shadow-sm">
              <Truck className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-base sm:text-lg font-bold tracking-tight text-neutral-900 truncate">
                SSM Owner Dashboard
              </h1>
              <p className="hidden sm:block text-xs text-neutral-500">
                Daily Bulk Price Control Panel
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 bg-neutral-100 hover:border-[#D4AF37] hover:text-[#9A7209] px-3 py-2 text-xs sm:text-sm font-medium text-neutral-800 transition-colors"
            >
              <ExternalLink className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              <span className="hidden sm:inline">View Live Site</span>
              <span className="sm:hidden">Live Site</span>
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 bg-neutral-100 hover:border-red-300 hover:bg-red-50 hover:text-red-700 disabled:opacity-60 px-3 py-2 text-xs sm:text-sm font-medium text-neutral-800 transition-colors cursor-pointer"
            >
              {isLoggingOut ? (
                <Loader2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 animate-spin" />
              ) : (
                <LogOut className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              )}
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {/* Page Heading & Save Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#FAF6E8] border border-[#D4AF37]/40 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#8A6300] mb-3">
              <span className="h-1.5 w-1.5 rounded-full bg-[#D4AF37]" />
              Live Pricing Control
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900">
              Material Prices
            </h2>
            <p className="mt-1 text-sm text-neutral-600">
              Update prices or units below. Changes appear immediately on the
              public website once saved.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {hasDirtyChanges && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF6E8] border border-[#D4AF37]/50 px-3 py-1.5 text-xs font-semibold text-[#8A6300]">
                <span className="h-2 w-2 rounded-full bg-[#D4AF37] animate-pulse" />
                {dirtyIds.size} unsaved {dirtyIds.size === 1 ? "change" : "changes"}
              </span>
            )}

            {hasDirtyChanges && (
              <button
                type="button"
                onClick={handleReset}
                disabled={isSaving}
                className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 bg-white hover:border-neutral-400 hover:text-neutral-900 disabled:opacity-50 px-3.5 py-2.5 text-sm font-medium text-neutral-700 transition-colors cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Reset</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleSaveAll}
              disabled={isSaving || !hasDirtyChanges}
              className="inline-flex items-center gap-2 rounded-lg bg-[#D4AF37] hover:bg-[#C59B27] disabled:bg-neutral-200 disabled:text-neutral-400 disabled:cursor-not-allowed px-5 py-2.5 text-sm font-bold text-neutral-950 transition-colors cursor-pointer shadow-md shadow-[#D4AF37]/20 disabled:shadow-none"
            >
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  <span>Save All Prices</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Desktop Table */}
        <div className="hidden lg:block rounded-2xl border border-neutral-200 bg-white overflow-hidden shadow-lg shadow-neutral-900/5">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-neutral-200 bg-[#F9FAFB] text-xs font-semibold uppercase tracking-wider text-neutral-500">
                <th className="py-3.5 px-6">Material</th>
                <th className="py-3.5 px-4 w-44">Price (₹)</th>
                <th className="py-3.5 px-4 w-44">Unit</th>
                <th className="py-3.5 px-4 w-56">Live Preview</th>
                <th className="py-3.5 px-6 w-52">Last Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {materials.map((material) => {
                const draft = drafts[material.id] ?? {
                  price: String(material.price),
                  unit: material.unit,
                };
                const isDirty = dirtyIds.has(material.id);
                const rowErr = validationErrors[material.id];
                const preview = formatPricePreview(draft.price, draft.unit);

                return (
                  <tr
                    key={material.id}
                    className={`transition-colors ${
                      isDirty
                        ? "bg-[#FAF6E8]/70"
                        : "hover:bg-[#F9FAFB]"
                    }`}
                  >
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`h-2 w-2 rounded-full shrink-0 ${
                            isDirty ? "bg-[#D4AF37]" : "bg-neutral-300"
                          }`}
                          title={isDirty ? "Modified" : "Unchanged"}
                        />
                        <div>
                          <div className="font-display text-base font-bold text-neutral-900">
                            {material.name}
                          </div>
                          <div className="text-xs text-neutral-500">
                            {material.subtitle}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      <div className="relative">
                        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#9A7209]">
                          ₹
                        </span>
                        <input
                          type="number"
                          inputMode="decimal"
                          min="0.01"
                          step="any"
                          aria-label={`${material.name} price`}
                          value={draft.price}
                          onChange={(e) =>
                            updateDraft(material.id, "price", e.target.value)
                          }
                          className={`w-full rounded-lg bg-[#F9FAFB] border pl-7 pr-3 py-2 text-sm font-mono font-semibold text-neutral-900 outline-none transition-colors ${
                            rowErr?.price
                              ? "border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/20"
                              : isDirty
                                ? "border-[#D4AF37] bg-white focus:border-[#B8860B] focus:ring-2 focus:ring-[#D4AF37]/25"
                                : "border-neutral-300 focus:border-[#D4AF37] focus:bg-white focus:ring-2 focus:ring-[#D4AF37]/25"
                          }`}
                        />
                      </div>
                      {rowErr?.price && (
                        <p className="mt-1 text-xs text-red-600">
                          {rowErr.price}
                        </p>
                      )}
                    </td>

                    <td className="py-4 px-4">
                      <input
                        type="text"
                        aria-label={`${material.name} unit`}
                        value={draft.unit}
                        onChange={(e) =>
                          updateDraft(material.id, "unit", e.target.value)
                        }
                        placeholder="e.g. 1 Unit"
                        className={`w-full rounded-lg bg-[#F9FAFB] border px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 outline-none transition-colors ${
                          rowErr?.unit
                            ? "border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/20"
                            : isDirty
                              ? "border-[#D4AF37] bg-white focus:border-[#B8860B] focus:ring-2 focus:ring-[#D4AF37]/25"
                              : "border-neutral-300 focus:border-[#D4AF37] focus:bg-white focus:ring-2 focus:ring-[#D4AF37]/25"
                        }`}
                      />
                      {rowErr?.unit && (
                        <p className="mt-1 text-xs text-red-600">
                          {rowErr.unit}
                        </p>
                      )}
                    </td>

                    <td className="py-4 px-4">
                      {preview ? (
                        <span
                          className={`inline-flex items-center rounded-lg border px-3 py-1.5 text-sm font-mono font-semibold ${
                            isDirty
                              ? "bg-[#FAF6E8] border-[#D4AF37]/50 text-[#8A6300]"
                              : "bg-[#F9FAFB] border-neutral-200 text-[#9A7209]"
                          }`}
                        >
                          {preview}
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700">
                          Invalid value
                        </span>
                      )}
                    </td>

                    <td className="py-4 px-6">
                      <div className="flex items-center gap-1.5 text-xs text-neutral-500">
                        <Clock className="h-3.5 w-3.5 shrink-0 text-neutral-400" />
                        <span suppressHydrationWarning>
                          {formatTimestamp(material.updatedAt)}
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile & Tablet Cards */}
        <div className="lg:hidden space-y-4">
          {materials.map((material) => {
            const draft = drafts[material.id] ?? {
              price: String(material.price),
              unit: material.unit,
            };
            const isDirty = dirtyIds.has(material.id);
            const rowErr = validationErrors[material.id];
            const preview = formatPricePreview(draft.price, draft.unit);

            return (
              <div
                key={material.id}
                className={`rounded-xl border p-4 sm:p-5 transition-colors shadow-sm ${
                  isDirty
                    ? "bg-[#FAF6E8]/60 border-[#D4AF37]"
                    : "bg-white border-neutral-200"
                }`}
              >
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div>
                    <h3 className="font-display text-lg font-bold text-neutral-900">
                      {material.name}
                    </h3>
                    <p className="text-xs text-neutral-500">
                      {material.subtitle}
                    </p>
                  </div>
                  {isDirty && (
                    <span className="shrink-0 rounded-full bg-[#FAF6E8] border border-[#D4AF37]/50 px-2.5 py-0.5 text-[11px] font-semibold text-[#8A6300]">
                      Edited
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor={`price-${material.id}`}
                      className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-1.5"
                    >
                      Price (₹)
                    </label>
                    <div className="relative">
                      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#9A7209]">
                        ₹
                      </span>
                      <input
                        id={`price-${material.id}`}
                        type="number"
                        inputMode="decimal"
                        min="0.01"
                        step="any"
                        value={draft.price}
                        onChange={(e) =>
                          updateDraft(material.id, "price", e.target.value)
                        }
                        className={`w-full rounded-lg bg-[#F9FAFB] border pl-7 pr-3 py-2.5 text-sm font-mono font-semibold text-neutral-900 outline-none transition-colors ${
                          rowErr?.price
                            ? "border-red-500 focus:border-red-500"
                            : "border-neutral-300 focus:border-[#D4AF37] focus:bg-white"
                        }`}
                      />
                    </div>
                    {rowErr?.price && (
                      <p className="mt-1 text-xs text-red-600">
                        {rowErr.price}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor={`unit-${material.id}`}
                      className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-1.5"
                    >
                      Unit
                    </label>
                    <input
                      id={`unit-${material.id}`}
                      type="text"
                      value={draft.unit}
                      onChange={(e) =>
                        updateDraft(material.id, "unit", e.target.value)
                      }
                      placeholder="e.g. 1 Unit"
                      className={`w-full rounded-lg bg-[#F9FAFB] border px-3 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 outline-none transition-colors ${
                        rowErr?.unit
                          ? "border-red-500 focus:border-red-500"
                          : "border-neutral-300 focus:border-[#D4AF37] focus:bg-white"
                      }`}
                    />
                    {rowErr?.unit && (
                      <p className="mt-1 text-xs text-red-600">{rowErr.unit}</p>
                    )}
                  </div>
                </div>

                <div className="mt-4 pt-3.5 border-t border-neutral-200 flex flex-wrap items-center justify-between gap-2">
                  {preview ? (
                    <span
                      className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-xs font-mono font-semibold ${
                        isDirty
                          ? "bg-[#FAF6E8] border-[#D4AF37]/50 text-[#8A6300]"
                          : "bg-[#F9FAFB] border-neutral-200 text-[#9A7209]"
                      }`}
                    >
                      {preview}
                    </span>
                  ) : (
                    <span className="inline-flex items-center rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700">
                      Invalid value
                    </span>
                  )}

                  <span
                    className="inline-flex items-center gap-1.5 text-xs text-neutral-500"
                    suppressHydrationWarning
                  >
                    <Clock className="h-3.5 w-3.5 text-neutral-400" />
                    {formatTimestamp(material.updatedAt)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom hint */}
        <p className="mt-5 text-xs text-neutral-500">
          Tip: Prices use Indian numbering format (e.g.{" "}
          <span className="font-mono text-neutral-700">₹5,500 / 1 Unit</span>) in
          the live preview and on the public storefront.
        </p>
      </main>

      {/* Toast Notification */}
      {toast && (
        <div
          role={toast.type === "error" ? "alert" : "status"}
          aria-live="polite"
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium shadow-xl max-w-sm bg-white ${
            toast.type === "success"
              ? "border-emerald-300 text-emerald-800"
              : "border-red-300 text-red-800"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
          ) : (
            <AlertCircle className="h-5 w-5 shrink-0 text-red-600" />
          )}
          <span className="flex-1">{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="text-neutral-400 hover:text-neutral-700 transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
