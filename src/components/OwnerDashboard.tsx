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
  Plus,
  Trash2,
} from "lucide-react";
import type { Material, MaterialCategory } from "@/lib/materials";
import { SsmLogo } from "@/components/SsmLogo";

interface OwnerDashboardProps {
  initialMaterials: Material[];
  initialAuthenticated: boolean;
}

interface EditableRow {
  id: string;
  name: string;
  subtitle: string;
  unit: string;
  price: number;
  updatedAt: string;
  parentName?: string;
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

const CATEGORY_OPTIONS: { value: MaterialCategory; label: string }[] = [
  { value: "sand", label: "M-Sand & P-Sand" },
  { value: "aggregate", label: "Gravel & Aggregates" },
  { value: "masonry", label: "Bricks & Cement" },
  { value: "other", label: "Other Supply" },
];

function flattenMaterials(materials: Material[]): EditableRow[] {
  const rows: EditableRow[] = [];
  for (const m of materials) {
    if (m.variants && m.variants.length > 0) {
      for (const v of m.variants) {
        rows.push({
          id: v.id,
          name: v.name,
          subtitle: v.subtitle,
          unit: v.unit,
          price: v.price,
          updatedAt: v.updatedAt,
          parentName: m.name,
        });
      }
    } else {
      rows.push({
        id: m.id,
        name: m.name,
        subtitle: m.subtitle,
        unit: m.unit,
        price: m.price,
        updatedAt: m.updatedAt,
      });
    }
  }
  return rows;
}

function buildDrafts(materials: Material[]): Record<string, DraftEntry> {
  const drafts: Record<string, DraftEntry> = {};
  for (const row of flattenMaterials(materials)) {
    drafts[row.id] = {
      price: String(row.price),
      unit: row.unit,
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

  // Add item form state
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [addMode, setAddMode] = useState<"material" | "variant">("material");
  const [addCategory, setAddCategory] = useState<MaterialCategory>("sand");
  const [addParentId, setAddParentId] = useState<string>(
    initialMaterials[0]?.id ?? ""
  );
  const [addName, setAddName] = useState("");
  const [addSubtitle, setAddSubtitle] = useState("");
  const [addPrice, setAddPrice] = useState("");
  const [addUnit, setAddUnit] = useState("");
  const [addError, setAddError] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  // Delete confirmation state
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Sync if server refreshes initialMaterials
  useEffect(() => {
    setMaterials(initialMaterials);
    setDrafts(buildDrafts(initialMaterials));
  }, [initialMaterials]);

  useEffect(() => {
    setAuthenticated(initialAuthenticated);
  }, [initialAuthenticated]);

  // Keep selected parent material valid if list changes
  useEffect(() => {
    if (materials.length > 0 && !materials.some((m) => m.id === addParentId)) {
      setAddParentId(materials[0].id);
    }
  }, [materials, addParentId]);

  // Auto-dismiss success toast
  useEffect(() => {
    if (!toast || toast.type !== "success") return;
    const timer = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(timer);
  }, [toast]);

  const editableRows = useMemo(() => flattenMaterials(materials), [materials]);

  const dirtyIds = useMemo(() => {
    const set = new Set<string>();
    for (const row of editableRows) {
      const draft = drafts[row.id];
      if (!draft) continue;
      const numericPrice = Number(draft.price);
      const priceChanged =
        !draft.price.trim() ||
        !Number.isFinite(numericPrice) ||
        numericPrice !== row.price;
      const unitChanged = draft.unit.trim() !== row.unit;
      if (priceChanged || unitChanged) {
        set.add(row.id);
      }
    }
    return set;
  }, [editableRows, drafts]);

  const validationErrors = useMemo(() => {
    const errs: Record<string, { price?: string; unit?: string }> = {};
    for (const row of editableRows) {
      const draft = drafts[row.id];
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
        errs[row.id] = rowErr;
      }
    }
    return errs;
  }, [editableRows, drafts]);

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
      setIsAddOpen(false);
      setConfirmDeleteId(null);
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

  function resetAddForm() {
    setAddMode("material");
    setAddCategory("sand");
    setAddParentId(materials[0]?.id ?? "");
    setAddName("");
    setAddSubtitle("");
    setAddPrice("");
    setAddUnit("");
    setAddError(null);
  }

  async function handleAddItem(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setAddError(null);
    setToast(null);

    const trimmedName = addName.trim();
    const trimmedSubtitle = addSubtitle.trim();
    const trimmedUnit = addUnit.trim();
    const numericPrice = Number(addPrice);

    if (!trimmedName) {
      setAddError("Item name is required.");
      return;
    }
    if (addMode === "variant" && !addParentId) {
      setAddError("Please select a parent material.");
      return;
    }
    if (!addPrice.trim() || !Number.isFinite(numericPrice) || numericPrice <= 0) {
      setAddError("Enter a valid positive price.");
      return;
    }
    if (!trimmedUnit) {
      setAddError("Unit is required.");
      return;
    }

    const payload =
      addMode === "material"
        ? {
            mode: "material" as const,
            category: addCategory,
            name: trimmedName,
            subtitle: trimmedSubtitle,
            price: numericPrice,
            unit: trimmedUnit,
          }
        : {
            mode: "variant" as const,
            parentId: addParentId,
            name: trimmedName,
            subtitle: trimmedSubtitle,
            price: numericPrice,
            unit: trimmedUnit,
          };

    setIsAdding(true);
    try {
      const res = await fetch("/api/materials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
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
            : "Failed to add item. Please try again.";
        setAddError(msg);
        return;
      }

      if (Array.isArray(data)) {
        setMaterials(data);
        setDrafts(buildDrafts(data));
      }

      setIsAddOpen(false);
      resetAddForm();
      setToast({
        type: "success",
        message:
          addMode === "variant"
            ? `Added variant "${trimmedName}" and published live.`
            : `Added "${trimmedName}" and published live.`,
      });
      router.refresh();
    } catch {
      setAddError("Network error while adding item. Please try again.");
    } finally {
      setIsAdding(false);
    }
  }

  async function handleDeleteItem(row: EditableRow) {
    setToast(null);
    setDeletingId(row.id);

    try {
      const res = await fetch(
        `/api/materials?id=${encodeURIComponent(row.id)}`,
        { method: "DELETE" }
      );

      const data = (await res.json().catch(() => null)) as
        | Material[]
        | { error?: string }
        | null;

      if (res.status === 401) {
        setAuthenticated(false);
        setLoginError("Your session expired. Please sign in again.");
        setToast(null);
        setConfirmDeleteId(null);
        router.refresh();
        return;
      }

      if (!res.ok) {
        const msg =
          data && !Array.isArray(data) && data.error
            ? data.error
            : "Failed to remove item. Please try again.";
        setToast({ type: "error", message: msg });
        return;
      }

      if (Array.isArray(data)) {
        setMaterials(data);
        setDrafts(buildDrafts(data));
      }

      setConfirmDeleteId(null);
      setToast({
        type: "success",
        message: `Removed "${row.name}" from live pricing.`,
      });
      router.refresh();
    } catch {
      setToast({
        type: "error",
        message: "Network error while removing item. Please try again.",
      });
    } finally {
      setDeletingId(null);
    }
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

    const updates = editableRows.map((row) => ({
      id: row.id,
      price: Number(drafts[row.id].price),
      unit: drafts[row.id].unit.trim(),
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
      <div className="min-h-screen overflow-x-clip bg-[#E3D5CA] text-[#2B211B] flex flex-col">
        {/* Subtle top terracotta accent stripe */}
        <div className="h-1 w-full bg-gradient-to-r from-[#5A3526] via-[#774936] to-[#945D47]" />

        <div className="flex-1 flex items-center justify-center px-4 py-12 relative overflow-hidden">
          {/* Background grid texture */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.35]"
            style={{
              backgroundImage:
                "linear-gradient(to right, #d6c7bc 1px, transparent 1px), linear-gradient(to bottom, #d6c7bc 1px, transparent 1px)",
              backgroundSize: "40px 40px",
            }}
          />

          <div className="relative w-full max-w-md">
            {/* Brand Header */}
            <div className="flex flex-col items-center text-center mb-8">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#EFE5DD] border border-[#774936]/40 text-[#774936] mb-4 shadow-md shadow-[#774936]/10">
                <Lock className="h-7 w-7" />
              </div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#774936] mb-1.5">
                SSM Transport
              </p>
              <h1 className="font-display text-3xl font-bold tracking-tight text-[#2B211B]">
                Owner Login
              </h1>
              <p className="mt-2 text-sm text-[#5C4D43] max-w-xs">
                Enter your owner password to manage live bulk pricing for
                materials.
              </p>
            </div>

            {/* Login Card */}
            <div className="rounded-2xl bg-white border border-[#D6C7BC] p-6 sm:p-8 shadow-xl shadow-[#2B211B]/5">
              <form onSubmit={handleLogin} className="space-y-5" noValidate>
                <div>
                  <label
                    htmlFor="owner-password"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#4A3B32] mb-2"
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
                      className={`w-full rounded-lg bg-[#F7F2EE] border px-4 py-3 pr-11 text-base sm:text-sm text-[#2B211B] placeholder:text-[#9B8B80] outline-none transition-colors ${
                        loginError
                          ? "border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/20"
                          : "border-[#D6C7BC] focus:border-[#774936] focus:bg-white focus:ring-2 focus:ring-[#774936]/25"
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8E7D72] hover:text-[#774936] transition-colors cursor-pointer"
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
                  className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#774936] hover:bg-[#613A2A] disabled:bg-[#774936]/60 disabled:cursor-not-allowed px-4 py-3 text-sm font-bold text-white transition-colors cursor-pointer shadow-md shadow-[#774936]/25"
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

              <div className="mt-6 pt-5 border-t border-[#E3D5CA] flex justify-center">
                <Link
                  href="/"
                  className="inline-flex items-center gap-2 text-sm font-medium text-[#6E5D52] hover:text-[#774936] transition-colors"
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
    <div className="min-h-screen overflow-x-clip bg-[#E3D5CA] text-[#2B211B] flex flex-col">
      {/* Accent bar */}
      <div className="h-1 w-full bg-gradient-to-r from-[#5A3526] via-[#774936] to-[#945D47]" />

      {/* Top Header */}
      <header className="sticky top-0 z-30 border-b border-[#D6C7BC] bg-white/95 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-3 sm:px-6 lg:px-8 min-h-16 py-2.5 sm:h-20 sm:py-0 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <SsmLogo size="md" className="shadow-sm" />
            <div className="min-w-0">
              <h1 className="font-display text-base sm:text-lg font-bold tracking-tight text-[#2B211B] truncate">
                SSM Owner Dashboard
              </h1>
              <p className="hidden sm:block text-xs text-[#6E5D52]">
                Daily Bulk Price Control Panel
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D6C7BC] bg-[#F7F2EE] hover:border-[#774936] hover:text-[#774936] px-2.5 sm:px-3 py-2 text-xs sm:text-sm font-medium text-[#2B211B] whitespace-nowrap transition-colors"
            >
              <ExternalLink className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              <span className="hidden sm:inline">View Live Site</span>
              <span className="sm:hidden">Live</span>
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D6C7BC] bg-[#F7F2EE] hover:border-red-300 hover:bg-red-50 hover:text-red-700 disabled:opacity-60 px-2.5 sm:px-3 py-2 text-xs sm:text-sm font-medium text-[#2B211B] whitespace-nowrap transition-colors cursor-pointer"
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
            <div className="inline-flex items-center gap-2 rounded-full bg-[#EFE5DD] border border-[#774936]/35 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#774936] mb-3">
              <span className="h-1.5 w-1.5 rounded-full bg-[#774936]" />
              Live Pricing Control
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#2B211B]">
              Material Prices
            </h2>
            <p className="mt-1 text-sm text-[#5C4D43]">
              Update prices or units below. Changes appear immediately on the
              public website once saved.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {hasDirtyChanges && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFE5DD] border border-[#774936]/40 px-3 py-1.5 text-xs font-semibold text-[#774936]">
                <span className="h-2 w-2 rounded-full bg-[#774936] animate-pulse" />
                {dirtyIds.size} unsaved {dirtyIds.size === 1 ? "change" : "changes"}
              </span>
            )}

            {hasDirtyChanges && (
              <button
                type="button"
                onClick={handleReset}
                disabled={isSaving}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#D6C7BC] bg-white hover:border-[#774936] hover:text-[#2B211B] disabled:opacity-50 px-3.5 py-2.5 text-sm font-medium text-[#4A3B32] transition-colors cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Reset</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setAddError(null);
                setIsAddOpen((prev) => !prev);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#774936]/40 bg-[#E3D5CA] hover:bg-[#D8C6B8] text-[#774936] px-4 py-2.5 text-sm font-bold transition-colors cursor-pointer"
            >
              {isAddOpen ? (
                <>
                  <X className="h-4 w-4" />
                  <span>Close Form</span>
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" />
                  <span>Add Item</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleSaveAll}
              disabled={isSaving || !hasDirtyChanges}
              className="inline-flex items-center gap-2 rounded-lg bg-[#774936] hover:bg-[#613A2A] disabled:bg-[#D6C7BC] disabled:text-[#6E5D52] disabled:cursor-not-allowed px-5 py-2.5 text-sm font-bold text-white transition-colors cursor-pointer shadow-md shadow-[#774936]/25 disabled:shadow-none"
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

        {/* Add Material / Variant Form Card */}
        {isAddOpen && (
          <section
            aria-label="Add new material or variant"
            className="mb-6 rounded-2xl border border-[#D6C7BC] bg-white p-5 sm:p-6 shadow-lg shadow-[#2B211B]/5"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
              <div>
                <h3 className="font-display text-lg font-bold text-[#2B211B]">
                  Add New Material or Variant
                </h3>
                <p className="text-xs text-[#6E5D52] mt-0.5">
                  New items are published immediately to the storefront price list.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsAddOpen(false);
                  setAddError(null);
                }}
                aria-label="Close add item form"
                className="rounded-lg p-1.5 text-[#8E7D72] hover:bg-[#F7F2EE] hover:text-[#2B211B] transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleAddItem} className="space-y-4" noValidate>
              {/* Item Type Segmented Control */}
              <div>
                <span className="block text-xs font-semibold uppercase tracking-wider text-[#5C4D43] mb-2">
                  Item Type
                </span>
                <div className="inline-flex w-full sm:w-auto rounded-lg border border-[#D6C7BC] bg-[#F7F2EE] p-1 gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setAddMode("material");
                      setAddError(null);
                    }}
                    className={`flex-1 sm:flex-none rounded-md px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                      addMode === "material"
                        ? "bg-[#774936] text-white shadow-sm"
                        : "text-[#5C4D43] hover:text-[#2B211B]"
                    }`}
                  >
                    New Material
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAddMode("variant");
                      setAddError(null);
                    }}
                    disabled={materials.length === 0}
                    className={`flex-1 sm:flex-none rounded-md px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                      addMode === "variant"
                        ? "bg-[#774936] text-white shadow-sm"
                        : "text-[#5C4D43] hover:text-[#2B211B]"
                    }`}
                  >
                    Add Variant to Existing
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {addMode === "material" ? (
                  <div>
                    <label
                      htmlFor="add-category"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#5C4D43] mb-1.5"
                    >
                      Category
                    </label>
                    <select
                      id="add-category"
                      value={addCategory}
                      onChange={(e) =>
                        setAddCategory(e.target.value as MaterialCategory)
                      }
                      className="w-full rounded-lg bg-[#F7F2EE] border border-[#D6C7BC] px-3 py-2.5 text-base sm:text-sm text-[#2B211B] outline-none transition-colors focus:border-[#774936] focus:bg-white focus:ring-2 focus:ring-[#774936]/25"
                    >
                      {CATEGORY_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div>
                    <label
                      htmlFor="add-parent"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#5C4D43] mb-1.5"
                    >
                      Parent Material
                    </label>
                    <select
                      id="add-parent"
                      value={addParentId}
                      onChange={(e) => setAddParentId(e.target.value)}
                      className="w-full rounded-lg bg-[#F7F2EE] border border-[#D6C7BC] px-3 py-2.5 text-base sm:text-sm text-[#2B211B] outline-none transition-colors focus:border-[#774936] focus:bg-white focus:ring-2 focus:ring-[#774936]/25"
                    >
                      {materials.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="add-name"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#5C4D43] mb-1.5"
                  >
                    Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="add-name"
                    type="text"
                    required
                    maxLength={80}
                    value={addName}
                    onChange={(e) => setAddName(e.target.value)}
                    placeholder={
                      addMode === "variant"
                        ? 'e.g. "Dalmia Cement"'
                        : 'e.g. "Red Soil"'
                    }
                    className="w-full rounded-lg bg-[#F7F2EE] border border-[#D6C7BC] px-3 py-2.5 text-base sm:text-sm text-[#2B211B] placeholder:text-[#9B8B80] outline-none transition-colors focus:border-[#774936] focus:bg-white focus:ring-2 focus:ring-[#774936]/25"
                  />
                </div>

                <div>
                  <label
                    htmlFor="add-subtitle"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#5C4D43] mb-1.5"
                  >
                    Subtitle / Spec
                  </label>
                  <input
                    id="add-subtitle"
                    type="text"
                    maxLength={140}
                    value={addSubtitle}
                    onChange={(e) => setAddSubtitle(e.target.value)}
                    placeholder='e.g. "OPC 53 Grade • 50kg Bag"'
                    className="w-full rounded-lg bg-[#F7F2EE] border border-[#D6C7BC] px-3 py-2.5 text-base sm:text-sm text-[#2B211B] placeholder:text-[#9B8B80] outline-none transition-colors focus:border-[#774936] focus:bg-white focus:ring-2 focus:ring-[#774936]/25"
                  />
                </div>

                <div>
                  <label
                    htmlFor="add-price"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#5C4D43] mb-1.5"
                  >
                    Price (₹) <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#774936]">
                      ₹
                    </span>
                    <input
                      id="add-price"
                      type="number"
                      inputMode="decimal"
                      min="0.01"
                      step="any"
                      required
                      value={addPrice}
                      onChange={(e) => setAddPrice(e.target.value)}
                      placeholder="e.g. 420"
                      className="w-full rounded-lg bg-[#F7F2EE] border border-[#D6C7BC] pl-7 pr-3 py-2.5 text-base sm:text-sm font-mono font-semibold text-[#2B211B] placeholder:text-[#9B8B80] placeholder:font-sans placeholder:font-normal outline-none transition-colors focus:border-[#774936] focus:bg-white focus:ring-2 focus:ring-[#774936]/25"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="add-unit"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#5C4D43] mb-1.5"
                  >
                    Unit <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="add-unit"
                    type="text"
                    required
                    maxLength={40}
                    value={addUnit}
                    onChange={(e) => setAddUnit(e.target.value)}
                    placeholder='e.g. "1 Bag" or "1 Unit"'
                    className="w-full rounded-lg bg-[#F7F2EE] border border-[#D6C7BC] px-3 py-2.5 text-base sm:text-sm text-[#2B211B] placeholder:text-[#9B8B80] outline-none transition-colors focus:border-[#774936] focus:bg-white focus:ring-2 focus:ring-[#774936]/25"
                  />
                </div>
              </div>

              {addError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm text-red-700"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-500" />
                  <span>{addError}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-[#E3D5CA]">
                <button
                  type="button"
                  onClick={() => {
                    resetAddForm();
                    setIsAddOpen(false);
                  }}
                  disabled={isAdding}
                  className="rounded-lg border border-[#D6C7BC] bg-white hover:border-[#774936] hover:text-[#2B211B] disabled:opacity-50 px-4 py-2.5 text-sm font-medium text-[#4A3B32] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isAdding}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#774936] hover:bg-[#613A2A] disabled:bg-[#774936]/60 disabled:cursor-not-allowed px-5 py-2.5 text-sm font-bold text-white transition-colors cursor-pointer shadow-md shadow-[#774936]/20"
                >
                  {isAdding ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Adding...</span>
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" />
                      <span>
                        {addMode === "variant" ? "Add Variant" : "Add Material"}
                      </span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* Desktop Table */}
        <div className="hidden lg:block rounded-2xl border border-[#D6C7BC] bg-white overflow-hidden shadow-lg shadow-[#2B211B]/5">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E3D5CA] bg-[#F7F2EE] text-xs font-semibold uppercase tracking-wider text-[#6E5D52]">
                <th className="py-3.5 px-6">Material</th>
                <th className="py-3.5 px-4 w-44">Price (₹)</th>
                <th className="py-3.5 px-4 w-44">Unit</th>
                <th className="py-3.5 px-4 w-56">Live Preview</th>
                <th className="py-3.5 px-4 w-48">Last Updated</th>
                <th className="py-3.5 px-5 w-36 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3D5CA]">
              {editableRows.map((row) => {
                const draft = drafts[row.id] ?? {
                  price: String(row.price),
                  unit: row.unit,
                };
                const isDirty = dirtyIds.has(row.id);
                const rowErr = validationErrors[row.id];
                const preview = formatPricePreview(draft.price, draft.unit);
                const labelPrefix = row.parentName
                  ? `${row.parentName} ${row.name}`
                  : row.name;

                return (
                  <tr
                    key={row.id}
                    className={`transition-colors ${
                      isDirty
                        ? "bg-[#EFE5DD]/75"
                        : "hover:bg-[#F7F2EE]"
                    }`}
                  >
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`h-2 w-2 rounded-full shrink-0 ${
                            isDirty ? "bg-[#774936]" : "bg-[#D6C7BC]"
                          }`}
                          title={isDirty ? "Modified" : "Unchanged"}
                        />
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-display text-base font-bold text-[#2B211B]">
                              {row.name}
                            </span>
                            {row.parentName && (
                              <span className="inline-flex items-center rounded-md bg-[#EFE5DD] border border-[#774936]/30 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#774936]">
                                {row.parentName}
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-[#6E5D52]">
                            {row.subtitle}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      <div className="relative">
                        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#774936]">
                          ₹
                        </span>
                        <input
                          type="number"
                          inputMode="decimal"
                          min="0.01"
                          step="any"
                          aria-label={`${labelPrefix} price`}
                          value={draft.price}
                          onChange={(e) =>
                            updateDraft(row.id, "price", e.target.value)
                          }
                          className={`w-full rounded-lg bg-[#F7F2EE] border pl-7 pr-3 py-2 text-base sm:text-sm font-mono font-semibold text-[#2B211B] outline-none transition-colors ${
                            rowErr?.price
                              ? "border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/20"
                              : isDirty
                                ? "border-[#774936] bg-white focus:border-[#613A2A] focus:ring-2 focus:ring-[#774936]/25"
                                : "border-[#D6C7BC] focus:border-[#774936] focus:bg-white focus:ring-2 focus:ring-[#774936]/25"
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
                        aria-label={`${labelPrefix} unit`}
                        value={draft.unit}
                        onChange={(e) =>
                          updateDraft(row.id, "unit", e.target.value)
                        }
                        placeholder="e.g. 1 Unit"
                        className={`w-full rounded-lg bg-[#F7F2EE] border px-3 py-2 text-base sm:text-sm text-[#2B211B] placeholder:text-[#9B8B80] outline-none transition-colors ${
                          rowErr?.unit
                            ? "border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/20"
                            : isDirty
                              ? "border-[#774936] bg-white focus:border-[#613A2A] focus:ring-2 focus:ring-[#774936]/25"
                              : "border-[#D6C7BC] focus:border-[#774936] focus:bg-white focus:ring-2 focus:ring-[#774936]/25"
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
                              ? "bg-[#EFE5DD] border-[#774936]/40 text-[#774936]"
                              : "bg-[#F7F2EE] border-[#E3D5CA] text-[#774936]"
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

                    <td className="py-4 px-4">
                      <div className="flex items-center gap-1.5 text-xs text-[#6E5D52]">
                        <Clock className="h-3.5 w-3.5 shrink-0 text-[#8E7D72]" />
                        <span suppressHydrationWarning>
                          {formatTimestamp(row.updatedAt)}
                        </span>
                      </div>
                    </td>

                    <td className="py-4 px-5 text-right">
                      {confirmDeleteId === row.id ? (
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleDeleteItem(row)}
                            disabled={deletingId === row.id}
                            className="inline-flex items-center gap-1 rounded-lg bg-red-600 hover:bg-red-700 disabled:opacity-60 px-2.5 py-1.5 text-xs font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
                          >
                            {deletingId === row.id ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              "Confirm?"
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            disabled={deletingId === row.id}
                            className="rounded-lg border border-[#D6C7BC] bg-white hover:bg-[#F7F2EE] disabled:opacity-60 px-2 py-1.5 text-xs font-medium text-[#5C4D43] transition-colors cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(row.id)}
                          disabled={deletingId !== null}
                          aria-label={`Remove ${labelPrefix}`}
                          title={`Remove ${labelPrefix}`}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-transparent hover:border-red-200 hover:bg-red-50 px-2.5 py-1.5 text-xs font-medium text-[#8E7D72] hover:text-red-600 disabled:opacity-50 transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                          <span>Remove</span>
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile & Tablet Cards */}
        <div className="lg:hidden space-y-4">
          {editableRows.map((row) => {
            const draft = drafts[row.id] ?? {
              price: String(row.price),
              unit: row.unit,
            };
            const isDirty = dirtyIds.has(row.id);
            const rowErr = validationErrors[row.id];
            const preview = formatPricePreview(draft.price, draft.unit);

            return (
              <div
                key={row.id}
                className={`rounded-xl border p-4 sm:p-5 transition-colors shadow-sm ${
                  isDirty
                    ? "bg-[#EFE5DD]/75 border-[#774936]"
                    : "bg-white border-[#D6C7BC]"
                }`}
              >
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div>
                    {row.parentName && (
                      <span className="inline-flex items-center rounded-md bg-[#EFE5DD] border border-[#774936]/30 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#774936] mb-1">
                        {row.parentName}
                      </span>
                    )}
                    <h3 className="font-display text-lg font-bold text-[#2B211B]">
                      {row.name}
                    </h3>
                    <p className="text-xs text-[#6E5D52]">
                      {row.subtitle}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {isDirty && (
                      <span className="shrink-0 rounded-full bg-[#EFE5DD] border border-[#774936]/40 px-2.5 py-0.5 text-[11px] font-semibold text-[#774936]">
                        Edited
                      </span>
                    )}
                    {confirmDeleteId === row.id ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleDeleteItem(row)}
                          disabled={deletingId === row.id}
                          className="inline-flex items-center gap-1 rounded-lg bg-red-600 hover:bg-red-700 disabled:opacity-60 px-2.5 py-1.5 text-xs font-semibold text-white transition-colors cursor-pointer"
                        >
                          {deletingId === row.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            "Confirm?"
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          disabled={deletingId === row.id}
                          className="rounded-lg border border-[#D6C7BC] bg-white hover:bg-[#F7F2EE] disabled:opacity-60 px-2 py-1.5 text-xs font-medium text-[#5C4D43] transition-colors cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(row.id)}
                        disabled={deletingId !== null}
                        aria-label={`Remove ${row.parentName ? `${row.parentName} ${row.name}` : row.name}`}
                        className="inline-flex items-center justify-center rounded-lg border border-[#E3D5CA] bg-[#F7F2EE] hover:border-red-200 hover:bg-red-50 p-1.5 text-[#8E7D72] hover:text-red-600 disabled:opacity-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor={`price-${row.id}`}
                      className="block text-xs font-semibold uppercase tracking-wider text-[#5C4D43] mb-1.5"
                    >
                      Price (₹)
                    </label>
                    <div className="relative">
                      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#774936]">
                        ₹
                      </span>
                      <input
                        id={`price-${row.id}`}
                        type="number"
                        inputMode="decimal"
                        min="0.01"
                        step="any"
                        value={draft.price}
                        onChange={(e) =>
                          updateDraft(row.id, "price", e.target.value)
                        }
                        className={`w-full rounded-lg bg-[#F7F2EE] border pl-7 pr-3 py-2.5 text-base sm:text-sm font-mono font-semibold text-[#2B211B] outline-none transition-colors ${
                          rowErr?.price
                            ? "border-red-500 focus:border-red-500"
                            : "border-[#D6C7BC] focus:border-[#774936] focus:bg-white"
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
                      htmlFor={`unit-${row.id}`}
                      className="block text-xs font-semibold uppercase tracking-wider text-[#5C4D43] mb-1.5"
                    >
                      Unit
                    </label>
                    <input
                      id={`unit-${row.id}`}
                      type="text"
                      value={draft.unit}
                      onChange={(e) =>
                        updateDraft(row.id, "unit", e.target.value)
                      }
                      placeholder="e.g. 1 Unit"
                      className={`w-full rounded-lg bg-[#F7F2EE] border px-3 py-2.5 text-base sm:text-sm text-[#2B211B] placeholder:text-[#9B8B80] outline-none transition-colors ${
                        rowErr?.unit
                          ? "border-red-500 focus:border-red-500"
                          : "border-[#D6C7BC] focus:border-[#774936] focus:bg-white"
                      }`}
                    />
                    {rowErr?.unit && (
                      <p className="mt-1 text-xs text-red-600">{rowErr.unit}</p>
                    )}
                  </div>
                </div>

                <div className="mt-4 pt-3.5 border-t border-[#E3D5CA] flex flex-wrap items-center justify-between gap-2">
                  {preview ? (
                    <span
                      className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-xs font-mono font-semibold ${
                        isDirty
                          ? "bg-[#EFE5DD] border-[#774936]/40 text-[#774936]"
                          : "bg-[#F7F2EE] border-[#E3D5CA] text-[#774936]"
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
                    className="inline-flex items-center gap-1.5 text-xs text-[#6E5D52]"
                    suppressHydrationWarning
                  >
                    <Clock className="h-3.5 w-3.5 text-[#8E7D72]" />
                    {formatTimestamp(row.updatedAt)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom hint */}
        <p className="mt-5 text-xs text-[#5C4D43]">
          Tip: Prices use Indian numbering format (e.g.{" "}
          <span className="font-mono text-[#2B211B]">₹5,500 / 1 Unit</span>) in
          the live preview and on the public storefront.
        </p>
      </main>

      {/* Toast Notification */}
      {toast && (
        <div
          role={toast.type === "error" ? "alert" : "status"}
          aria-live="polite"
          className={`fixed bottom-4 left-4 right-4 sm:bottom-5 sm:left-auto sm:right-5 z-50 flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium shadow-xl sm:max-w-sm bg-white ${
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
