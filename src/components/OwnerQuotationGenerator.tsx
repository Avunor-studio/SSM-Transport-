"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  Calculator,
  CheckCircle2,
  Eye,
  FileText,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  RotateCcw,
  Share2,
  Trash2,
  User,
} from "lucide-react";
import type { Material } from "@/lib/materials";
import {
  buildQuotationRef,
  encodeQuotationToken,
  formatDisplayDate,
  formatInr,
  formatWhatsAppPdfShare,
  formatWhatsAppQuotation,
  type QuotationLineItem,
  type QuotationPayload,
} from "@/lib/quotePdf";

interface OwnerQuotationGeneratorProps {
  materials: Material[];
  phone: string;
  whatsappNumber: string;
  companyName: string;
  stockAddress: string;
  serviceAreas: string;
}

interface DraftRow {
  rowId: string;
  materialId: string;
  variantId: string;
  quantity: string;
}

function createDraftRow(materials: Material[], index: number): DraftRow {
  const mat = materials[index % Math.max(materials.length, 1)] ?? materials[0];
  return {
    rowId: `row-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    materialId: mat?.id ?? "",
    variantId: mat?.variants?.[0]?.id ?? "",
    quantity: "1",
  };
}

function normalizeWhatsAppTarget(phoneInput: string): string {
  const digits = phoneInput.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 11 && digits.startsWith("0")) {
    return `91${digits.slice(1)}`;
  }
  return digits;
}

function QuotationDocumentSheet({ payload }: { payload: QuotationPayload }) {
  return (
    <div className="overflow-hidden rounded-xl border border-[#D6C7BC] bg-white shadow-md">
      {/* Header Banner */}
      <div className="border-b-4 border-[#E3D5CA] bg-[#774936] px-5 py-4 text-white sm:px-6 sm:py-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="font-display text-lg font-extrabold tracking-tight sm:text-xl">
              {payload.companyName.toUpperCase()}
            </p>
            <p className="text-xs text-[#F5EDE7]">
              Direct Quarry &amp; Stockyard Construction Material Supply
            </p>
            <p className="mt-1.5 text-[11px] text-[#EEDFD4]">
              Yard: {payload.stockAddress} • {payload.phone}
            </p>
            <p className="text-[11px] text-[#EEDFD4]">
              Supplying: {payload.serviceAreas}
            </p>
          </div>
          <div className="rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-left sm:text-right">
            <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#F5EDE7]">
              Proforma Quotation
            </p>
            <p className="mt-0.5 font-mono text-xs font-bold text-white">
              {payload.quoteRef}
            </p>
            <p className="mt-0.5 text-[11px] text-[#EEDFD4]">
              {formatDisplayDate(payload.issuedAt)}
            </p>
          </div>
        </div>
      </div>

      {/* Customer & Site Grid */}
      <div className="grid grid-cols-1 gap-3 border-b border-[#E7DDD5] bg-[#FAF7F4] p-4 sm:grid-cols-2 sm:px-6">
        <div className="rounded-lg border border-[#E5D9D0] bg-white p-3">
          <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#774936]">
            Prepared For
          </p>
          <p className="mt-1 text-sm font-bold text-[#2B211B]">
            {payload.customerName || "Valued Customer"}
          </p>
          <p className="mt-0.5 text-xs text-[#5C4D43]">
            Ph: {payload.customerPhone || "To be provided"}
          </p>
        </div>
        <div className="rounded-lg border border-[#E5D9D0] bg-white p-3">
          <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#774936]">
            Delivery Site Address
          </p>
          <p className="mt-1 text-xs font-medium leading-relaxed text-[#2B211B]">
            {payload.deliveryLocation || "Site address pending"}
          </p>
        </div>
      </div>

      {/* Itemized Rate Breakdown (Mobile Cards + Desktop Table) */}
      <div className="px-4 py-4 sm:px-6">
        <div className="space-y-2.5 sm:hidden">
          {payload.items.map((item, idx) => (
            <div
              key={`mob-${item.materialName}-${item.variantName ?? "base"}-${idx}`}
              className="rounded-lg border border-[#E5D9D0] bg-[#FAF7F4] p-3 text-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="font-semibold text-[#2B211B]">
                  <span className="mr-1.5 font-mono text-[#774936]">
                    #{idx + 1}
                  </span>
                  {item.materialName}
                  {item.variantName ? (
                    <span className="ml-1 font-normal text-[#5C4D43]">
                      ({item.variantName})
                    </span>
                  ) : null}
                </p>
                <span className="shrink-0 font-mono font-bold text-[#774936]">
                  {formatInr(item.amount)}
                </span>
              </div>
              <p className="mt-1 text-[11px] text-[#5C4D43]">
                {formatInr(item.unitPrice)} / {item.unit} × {item.quantity}{" "}
                {item.unit}
              </p>
            </div>
          ))}
        </div>

        <div className="hidden overflow-x-auto sm:block">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="bg-[#774936] text-white">
                <th className="rounded-tl-md px-3 py-2.5 font-semibold">#</th>
                <th className="px-3 py-2.5 font-semibold">
                  Material &amp; Grade
                </th>
                <th className="px-3 py-2.5 font-semibold">Unit</th>
                <th className="px-3 py-2.5 text-right font-semibold">Rate</th>
                <th className="px-3 py-2.5 text-right font-semibold">Qty</th>
                <th className="rounded-tr-md px-3 py-2.5 text-right font-semibold">
                  Amount
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECE2DA]">
              {payload.items.map((item, idx) => (
                <tr
                  key={`${item.materialName}-${item.variantName ?? "base"}-${idx}`}
                  className={idx % 2 === 1 ? "bg-[#FBF8F6]" : "bg-white"}
                >
                  <td className="px-3 py-2.5 font-mono font-semibold text-[#774936]">
                    {idx + 1}
                  </td>
                  <td className="px-3 py-2.5 font-semibold text-[#2B211B]">
                    {item.materialName}
                    {item.variantName ? (
                      <span className="ml-1 font-normal text-[#5C4D43]">
                        ({item.variantName})
                      </span>
                    ) : null}
                  </td>
                  <td className="px-3 py-2.5 text-[#5C4D43]">{item.unit}</td>
                  <td className="px-3 py-2.5 text-right font-mono text-[#2B211B]">
                    {formatInr(item.unitPrice)}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono font-semibold text-[#2B211B]">
                    {item.quantity}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono font-bold text-[#2B211B]">
                    {formatInr(item.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Summary Box */}
        <div className="mt-4 flex justify-end">
          <div className="w-full max-w-xs overflow-hidden rounded-lg border border-[#D6C7BC] bg-[#FAF7F4]">
            <div className="flex items-center justify-between px-3.5 py-2 text-xs text-[#5C4D43]">
              <span>Material Subtotal</span>
              <span className="font-mono font-semibold text-[#2B211B]">
                {formatInr(payload.totalAmount)}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-[#E7DDD5] px-3.5 py-2 text-xs text-[#5C4D43]">
              <span>Freight / Unloading</span>
              <span className="text-[11px] font-medium text-[#6E5D52]">
                Confirmed by distance
              </span>
            </div>
            <div className="flex items-center justify-between bg-[#774936] px-3.5 py-2.5 text-white">
              <span className="text-xs font-bold uppercase tracking-wider">
                Estimated Total
              </span>
              <span className="font-display text-base font-extrabold">
                {formatInr(payload.totalAmount)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Terms Footer */}
      <div className="border-t border-[#E7DDD5] bg-[#FAF7F4] px-4 py-3 text-[11px] leading-relaxed text-[#6E5D52] sm:px-6">
        <p className="font-semibold text-[#4A3B32]">Terms &amp; Dispatch Notes</p>
        <p>
          • Rates reflect live yard pricing from {payload.stockAddress}. Final
          payable is confirmed upon site distance and weighbridge/unit slip.
        </p>
        {payload.notes?.trim() ? (
          <p className="mt-1 font-medium text-[#2B211B]">
            • Note: {payload.notes.trim()}
          </p>
        ) : null}
      </div>
    </div>
  );
}

export function OwnerQuotationGenerator({
  materials,
  phone,
  whatsappNumber,
  companyName,
  stockAddress,
  serviceAreas,
}: OwnerQuotationGeneratorProps) {
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [rows, setRows] = useState<DraftRow[]>(() => [
    createDraftRow(materials, 0),
  ]);
  const [location, setLocation] = useState("");
  const [notes, setNotes] = useState("");
  const [showLiveSheet, setShowLiveSheet] = useState(false);
  const [submittedPayload, setSubmittedPayload] =
    useState<QuotationPayload | null>(null);
  const [share, setShare] = useState<{ pdfUrl: string; expiresAt: Date } | null>(null);
  const [sharing, setSharing] = useState(false);
  const [shareError, setShareError] = useState<string | null>(null);

  const resolvedItems: QuotationLineItem[] = useMemo(() => {
    return rows
      .map<QuotationLineItem | null>((row) => {
        const mat =
          materials.find((m) => m.id === row.materialId) ?? materials[0];
        if (!mat) return null;
        const variants = mat.variants ?? [];
        const activeVariant =
          variants.length > 0
            ? variants.find((v) => v.id === row.variantId) ?? variants[0]
            : null;
        const unitPrice = activeVariant ? activeVariant.price : mat.price;
        const unit = activeVariant ? activeVariant.unit : mat.unit;
        const qty = Math.max(0, Number.parseFloat(row.quantity) || 0);
        return {
          materialName: mat.name,
          ...(activeVariant?.name ? { variantName: activeVariant.name } : {}),
          unit,
          unitPrice,
          quantity: qty,
          amount: Math.round(unitPrice * qty),
        };
      })
      .filter((item): item is QuotationLineItem => item !== null);
  }, [materials, rows]);

  const estimatedTotal = useMemo(
    () => resolvedItems.reduce((sum, item) => sum + item.amount, 0),
    [resolvedItems]
  );

  const buildPayload = (): QuotationPayload => ({
    quoteRef: buildQuotationRef(),
    issuedAt: new Date(),
    companyName,
    phone,
    whatsappNumber,
    stockAddress,
    serviceAreas,
    customerName: customerName.trim(),
    customerPhone: customerPhone.trim(),
    deliveryLocation: location.trim(),
    notes: notes.trim(),
    items: resolvedItems.filter((item) => item.quantity > 0),
    totalAmount: estimatedTotal,
  });

  const livePayload: QuotationPayload = useMemo(
    () => ({
      quoteRef: "SSM-QT-PREVIEW",
      issuedAt: new Date(),
      companyName,
      phone,
      whatsappNumber,
      stockAddress,
      serviceAreas,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      deliveryLocation: location.trim(),
      notes: notes.trim(),
      items: resolvedItems,
      totalAmount: estimatedTotal,
    }),
    [
      companyName,
      customerName,
      customerPhone,
      estimatedTotal,
      location,
      notes,
      phone,
      resolvedItems,
      serviceAreas,
      stockAddress,
      whatsappNumber,
    ]
  );

  const updateRowMaterial = (rowId: string, nextMaterialId: string) => {
    const nextMaterial = materials.find((m) => m.id === nextMaterialId);
    setRows((prev) =>
      prev.map((row) =>
        row.rowId === rowId
          ? {
              ...row,
              materialId: nextMaterialId,
              variantId: nextMaterial?.variants?.[0]?.id ?? "",
            }
          : row
      )
    );
  };

  const updateRowField = (
    rowId: string,
    field: "variantId" | "quantity",
    value: string
  ) => {
    setRows((prev) =>
      prev.map((row) => (row.rowId === rowId ? { ...row, [field]: value } : row))
    );
  };

  const addRow = () => {
    if (materials.length === 0) return;
    setRows((prev) => [...prev, createDraftRow(materials, prev.length)]);
  };

  const removeRow = (rowId: string) => {
    setRows((prev) =>
      prev.length > 1 ? prev.filter((r) => r.rowId !== rowId) : prev
    );
  };

  const createPdfShare = async (payload: QuotationPayload) => {
    const token = encodeQuotationToken(payload);
    const res = await fetch("/api/quote/sign", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    });
    if (!res.ok) {
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      throw new Error(
        data?.error || "Unable to create a quotation link. Please try again."
      );
    }
    const data = (await res.json()) as { id?: string; expiresAt?: string };
    if (!data.id || !data.expiresAt) {
      throw new Error("The server did not return a quotation link.");
    }
    const pdfUrl = new URL("/api/quote/pdf", window.location.origin);
    pdfUrl.searchParams.set("q", data.id);
    return { pdfUrl: pdfUrl.toString(), expiresAt: new Date(data.expiresAt) };
  };

  const buildWhatsAppHref = (text: string, targetCustomerPhone: string) => {
    const targetDigits = normalizeWhatsAppTarget(targetCustomerPhone);
    const encoded = encodeURIComponent(text);
    return targetDigits
      ? `https://wa.me/${targetDigits}?text=${encoded}`
      : `https://wa.me/?text=${encoded}`;
  };

  const openWhatsAppQuote = async (payload: QuotationPayload) => {
    setSharing(true);
    setShareError(null);
    const popup = window.open("about:blank", "_blank");
    if (popup) popup.opener = null;
    try {
      const nextShare = await createPdfShare(payload);
      setShare(nextShare);
      setSubmittedPayload(payload);
      const text = formatWhatsAppQuotation(payload, nextShare.pdfUrl);
      const href = buildWhatsAppHref(text, payload.customerPhone);
      if (popup) {
        popup.location.href = href;
      } else {
        window.open(href, "_blank", "noopener,noreferrer");
      }
    } catch (err) {
      if (popup) popup.close();
      setShareError(
        err instanceof Error ? err.message : "Failed to prepare quotation PDF."
      );
    } finally {
      setSharing(false);
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validItems = resolvedItems.filter((item) => item.quantity > 0);
    if (validItems.length === 0) return;

    const payload = buildPayload();
    setSharing(true);
    setShareError(null);
    try {
      setShare(await createPdfShare(payload));
      setSubmittedPayload(payload);
    } catch (err) {
      setShareError(
        err instanceof Error ? err.message : "Failed to prepare quotation PDF."
      );
    } finally {
      setSharing(false);
    }
  };

  if (materials.length === 0) {
    return null;
  }

  return (
    <section
      id="owner-quotation"
      aria-label="Customer PDF and WhatsApp Quotation Generator"
      className="mt-8 rounded-2xl border border-[#D6C7BC] bg-white p-4 shadow-lg shadow-[#2B211B]/5 sm:p-6"
    >
      {submittedPayload && share ? (
        (() => {
          const { pdfUrl, expiresAt } = share;
          const sharePdfWaUrl = buildWhatsAppHref(
            formatWhatsAppPdfShare(submittedPayload, pdfUrl),
            submittedPayload.customerPhone
          );
          const waUrl = buildWhatsAppHref(
            formatWhatsAppQuotation(submittedPayload, pdfUrl),
            submittedPayload.customerPhone
          );

          return (
            <div className="space-y-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-50 text-emerald-600">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#2B211B] sm:text-xl">
                      Customer Quotation Sheet Ready
                    </h3>
                    <p className="text-xs text-[#5C4D43]">
                      {submittedPayload.customerPhone
                        ? `Ready to send directly to customer (${submittedPayload.customerPhone}) on WhatsApp.`
                        : "Pick the customer chat in WhatsApp when sending."}
                    </p>
                    <p className="text-xs text-[#5C4D43]">
                      PDF link expires on {formatDisplayDate(expiresAt)}.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSubmittedPayload(null);
                    setShare(null);
                    setShareError(null);
                  }}
                  className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg border border-[#D6C7BC] bg-[#F7F2EE] px-3 py-1.5 text-xs font-semibold text-[#2B211B] transition hover:border-[#774936] hover:bg-[#E3D5CA] cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Edit Quote
                </button>
              </div>

              <QuotationDocumentSheet payload={submittedPayload} />

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <a
                  href={sharePdfWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#774936] px-4 py-3 text-sm font-bold text-white shadow-md shadow-[#774936]/20 transition hover:bg-[#613A2A]"
                >
                  <Share2 className="h-4 w-4" />
                  Share PDF Quotation to WhatsApp
                </a>

                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 rounded-xl border border-[#774936] bg-[#FAF5F1] px-4 py-3 text-sm font-bold text-[#774936] transition hover:bg-[#EFE5DD]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Send Formatted Quote on WhatsApp
                </a>
              </div>
            </div>
          );
        })()
      ) : (
        <form onSubmit={handleSubmit}>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-[#EDE3DB] pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#774936]/12 text-[#774936]">
                <FileText className="h-4 w-4" />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-[#2B211B] sm:text-lg">
                  Customer Quotation &amp; WhatsApp Generator
                </h3>
                <p className="text-xs text-[#6E5D52]">
                  Owner-only tool: build a PDF-style quote using live yard rates
                  and send it straight to any customer on WhatsApp.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowLiveSheet((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D6C7BC] bg-[#F7F2EE] px-3 py-1.5 text-xs font-semibold text-[#2B211B] transition hover:border-[#774936] hover:bg-[#E3D5CA] cursor-pointer"
            >
              <Eye className="h-3.5 w-3.5 text-[#774936]" />
              {showLiveSheet ? "Hide PDF Preview" : "Preview PDF Sheet"}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Customer Name */}
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#4A3B32]">
                Customer Name
              </span>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8E7D72]" />
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Karthik Kumar"
                  className="w-full rounded-xl border border-[#D6C7BC] bg-[#F7F2EE] py-2.5 pl-10 pr-4 text-base text-[#2B211B] placeholder-[#9B8B80] outline-none transition focus:border-[#774936] focus:bg-white focus:ring-2 focus:ring-[#774936]/25 sm:text-sm"
                />
              </div>
            </label>

            {/* Customer WhatsApp Number */}
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#4A3B32]">
                Customer WhatsApp / Phone
              </span>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8E7D72]" />
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="e.g. 9876543210"
                  className="w-full rounded-xl border border-[#D6C7BC] bg-[#F7F2EE] py-2.5 pl-10 pr-4 text-base text-[#2B211B] placeholder-[#9B8B80] outline-none transition focus:border-[#774936] focus:bg-white focus:ring-2 focus:ring-[#774936]/25 sm:text-sm"
                />
              </div>
            </label>

            {/* Line Items */}
            <div className="space-y-3 sm:col-span-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#4A3B32]">
                  Materials &amp; Quantities
                </span>
                <button
                  type="button"
                  onClick={addRow}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#D6C7BC] bg-[#F7F2EE] px-2.5 py-1 text-xs font-semibold text-[#774936] transition hover:border-[#774936] hover:bg-[#E3D5CA] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Material
                </button>
              </div>

              {rows.map((row, idx) => {
                const mat =
                  materials.find((m) => m.id === row.materialId) ??
                  materials[0];
                const variants = mat?.variants ?? [];
                const hasVariants = variants.length > 0;
                const activeVariant = hasVariants
                  ? variants.find((v) => v.id === row.variantId) ?? variants[0]
                  : null;
                const activePrice = activeVariant
                  ? activeVariant.price
                  : mat?.price ?? 0;
                const activeUnit = activeVariant
                  ? activeVariant.unit
                  : mat?.unit ?? "Units";
                const rowQty = Math.max(
                  0,
                  Number.parseFloat(row.quantity) || 0
                );

                return (
                  <div
                    key={row.rowId}
                    className="rounded-xl border border-[#E2D6CD] bg-[#FAF7F4] p-3.5"
                  >
                    <div className="mb-2 flex items-center justify-between">
                      <span className="font-mono text-[11px] font-bold text-[#774936]">
                        ITEM #{idx + 1} • {formatInr(activePrice)} /{" "}
                        {activeUnit}
                      </span>
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-xs font-bold text-[#2B211B]">
                          {formatInr(activePrice * rowQty)}
                        </span>
                        {rows.length > 1 ? (
                          <button
                            type="button"
                            onClick={() => removeRow(row.rowId)}
                            aria-label={`Remove item ${idx + 1}`}
                            className="rounded-md p-1 text-[#8E7D72] transition hover:bg-red-50 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        ) : null}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                      <div
                        className={hasVariants ? "sm:col-span-5" : "sm:col-span-8"}
                      >
                        <select
                          aria-label={`Material for item ${idx + 1}`}
                          value={mat?.id ?? ""}
                          onChange={(e) =>
                            updateRowMaterial(row.rowId, e.target.value)
                          }
                          required
                          className="w-full rounded-xl border border-[#D6C7BC] bg-white px-3 py-2.5 text-sm text-[#2B211B] outline-none transition focus:border-[#774936] focus:ring-2 focus:ring-[#774936]/25"
                        >
                          {materials.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.variants && m.variants.length > 0
                                ? `${m.name} (from ${formatInr(
                                    Math.min(...m.variants.map((v) => v.price))
                                  )})`
                                : `${m.name} (${formatInr(m.price)} / ${m.unit})`}
                            </option>
                          ))}
                        </select>
                      </div>

                      {hasVariants ? (
                        <div className="sm:col-span-4">
                          <select
                            aria-label={`Variant for item ${idx + 1}`}
                            value={activeVariant?.id ?? ""}
                            onChange={(e) =>
                              updateRowField(
                                row.rowId,
                                "variantId",
                                e.target.value
                              )
                            }
                            required
                            className="w-full rounded-xl border border-[#D6C7BC] bg-white px-3 py-2.5 text-sm text-[#2B211B] outline-none transition focus:border-[#774936] focus:ring-2 focus:ring-[#774936]/25"
                          >
                            {variants.map((v) => (
                              <option key={v.id} value={v.id}>
                                {v.name} — {formatInr(v.price)}
                              </option>
                            ))}
                          </select>
                        </div>
                      ) : null}

                      <div
                        className={hasVariants ? "sm:col-span-3" : "sm:col-span-4"}
                      >
                        <input
                          type="number"
                          min="1"
                          step="any"
                          required
                          aria-label={`Quantity in ${activeUnit}`}
                          value={row.quantity}
                          onChange={(e) =>
                            updateRowField(
                              row.rowId,
                              "quantity",
                              e.target.value
                            )
                          }
                          placeholder={activeUnit}
                          className="w-full rounded-xl border border-[#D6C7BC] bg-white px-3 py-2.5 text-sm font-semibold text-[#2B211B] outline-none transition focus:border-[#774936] focus:ring-2 focus:ring-[#774936]/25"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Delivery Location */}
            <label className="block sm:col-span-2">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#4A3B32]">
                Delivery Location / Site Address
              </span>
              <div className="relative">
                <MapPin className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#8E7D72]" />
                <textarea
                  required
                  rows={2}
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Area, landmark, or site address across Erode, Tirupur or Namakkal"
                  className="w-full resize-none rounded-xl border border-[#D6C7BC] bg-[#F7F2EE] py-2.5 pl-10 pr-4 text-base text-[#2B211B] placeholder-[#9B8B80] outline-none transition focus:border-[#774936] focus:bg-white focus:ring-2 focus:ring-[#774936]/25 sm:text-sm"
                />
              </div>
            </label>

            {/* Optional Note */}
            <label className="block sm:col-span-2">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#4A3B32]">
                Unloading / Timing Note (Optional)
              </span>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Morning 7 AM slab concrete pour, tipper access available"
                className="w-full rounded-xl border border-[#D6C7BC] bg-[#F7F2EE] px-4 py-2.5 text-base text-[#2B211B] placeholder-[#9B8B80] outline-none transition focus:border-[#774936] focus:bg-white focus:ring-2 focus:ring-[#774936]/25 sm:text-sm"
              />
            </label>
          </div>

          {showLiveSheet ? (
            <div className="mt-5">
              <QuotationDocumentSheet payload={livePayload} />
            </div>
          ) : null}

          <div className="mt-5 flex flex-col gap-3 rounded-xl border border-[#774936]/30 bg-[#EFE5DD] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#774936]/15 text-[#774936]">
                <Calculator className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#774936]">
                  Estimated Total ({resolvedItems.length}{" "}
                  {resolvedItems.length === 1 ? "Item" : "Items"})
                </p>
                <p className="text-xs text-[#5C4D43]">
                  PDF sheet &amp; formatted WhatsApp quotation ready
                </p>
              </div>
            </div>
            <div className="font-display text-2xl font-extrabold tracking-tight text-[#774936] sm:text-3xl">
              {formatInr(estimatedTotal)}
            </div>
          </div>

          {shareError && (
            <p
              role="alert"
              className="mt-4 rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700"
            >
              {shareError}
            </p>
          )}

          <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
            <button
              type="submit"
              disabled={sharing}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#774936] px-5 py-3.5 text-sm font-bold text-white shadow-md shadow-[#774936]/25 transition hover:bg-[#613A2A] disabled:opacity-60 cursor-pointer"
            >
              <FileText className="h-4 w-4" strokeWidth={2.2} />
              {sharing ? "Creating PDF link..." : "Generate Formatted Quote & PDF"}
            </button>
            <button
              type="button"
              disabled={sharing}
              onClick={() => {
                const payload = buildPayload();
                if (payload.items.length === 0) return;
                void openWhatsAppQuote(payload);
              }}
              className="flex items-center justify-center gap-2 rounded-xl border border-[#774936] bg-[#FAF5F1] px-4 py-3.5 text-sm font-bold text-[#774936] transition hover:bg-[#EFE5DD] disabled:opacity-60 cursor-pointer"
            >
              <MessageCircle className="h-4 w-4" />
              Send on WhatsApp
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
