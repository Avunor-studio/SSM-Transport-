"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  Calculator,
  CheckCircle2,
  MapPin,
  MessageCircle,
  Phone,
  RotateCcw,
  User,
} from "lucide-react";
import type { Material } from "@/lib/materials";

interface QuoteFormProps {
  materials: Material[];
  phone: string;
  whatsappNumber: string;
  companyName: string;
}

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

interface SubmittedOrder {
  customerName: string;
  customerPhone: string;
  materialName: string;
  unit: string;
  quantity: number;
  total: number;
  location: string;
  waUrl: string;
}

export function QuoteForm({
  materials,
  phone,
  whatsappNumber,
  companyName,
}: QuoteFormProps) {
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [materialId, setMaterialId] = useState(materials[0]?.id ?? "");
  const [variantId, setVariantId] = useState(
    materials[0]?.variants?.[0]?.id ?? ""
  );
  const [quantity, setQuantity] = useState("1");
  const [location, setLocation] = useState("");
  const [submitted, setSubmitted] = useState<SubmittedOrder | null>(null);

  const selectedMaterial = useMemo(
    () => materials.find((m) => m.id === materialId) ?? materials[0],
    [materials, materialId]
  );

  const variants = selectedMaterial?.variants ?? [];
  const hasVariants = variants.length > 0;
  const activeVariant = hasVariants
    ? variants.find((v) => v.id === variantId) ?? variants[0]
    : null;

  const activePrice = activeVariant
    ? activeVariant.price
    : selectedMaterial?.price ?? 0;
  const activeUnit = activeVariant
    ? activeVariant.unit
    : selectedMaterial?.unit ?? "Units";
  const activeLabel = selectedMaterial
    ? activeVariant
      ? `${selectedMaterial.name} — ${activeVariant.name}`
      : selectedMaterial.name
    : "";

  const parsedQty = Math.max(0, Number.parseFloat(quantity) || 0);
  const estimatedTotal = selectedMaterial ? activePrice * parsedQty : 0;

  const handleMaterialChange = (nextId: string) => {
    setMaterialId(nextId);
    const nextMaterial = materials.find((m) => m.id === nextId);
    setVariantId(nextMaterial?.variants?.[0]?.id ?? "");
  };

  const cleanWa = whatsappNumber.replace(/\D/g, "");
  const telHref = `tel:${phone.replace(/[^\d+]/g, "")}`;

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedMaterial || parsedQty <= 0) return;

    const total = Math.round(activePrice * parsedQty);
    const lines = [
      `Hello ${companyName}, I would like to request a quote/order:`,
      `• Material: ${activeLabel} (${inrFormatter.format(activePrice)} / ${activeUnit})`,
      `• Quantity: ${parsedQty} × ${activeUnit}`,
      `• Estimated Total: ${inrFormatter.format(total)}`,
      `• Name: ${customerName.trim()}`,
      `• Phone: ${customerPhone.trim()}`,
      `• Delivery Location: ${location.trim()}`,
    ];
    const waUrl = `https://wa.me/${cleanWa}?text=${encodeURIComponent(
      lines.join("\n")
    )}`;

    setSubmitted({
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      materialName: activeLabel,
      unit: activeUnit,
      quantity: parsedQty,
      total,
      location: location.trim(),
      waUrl,
    });

    window.open(waUrl, "_blank", "noopener,noreferrer");
  };

  if (submitted) {
    return (
      <div className="rounded-2xl border border-emerald-500/40 bg-white p-6 shadow-xl shadow-neutral-900/5 sm:p-8">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-display text-xl font-bold text-neutral-900">
              Quote Request Ready on WhatsApp
            </h3>
            <p className="mt-1 text-sm text-neutral-600">
              We&apos;ve opened WhatsApp with your order details. If it didn&apos;t
              open automatically, use the button below or call us directly.
            </p>
          </div>
        </div>

        <dl className="mt-6 grid grid-cols-1 gap-3 rounded-xl border border-neutral-200 bg-[#F9FAFB] p-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs uppercase tracking-wider text-neutral-500">
              Customer
            </dt>
            <dd className="mt-0.5 font-semibold text-neutral-900">
              {submitted.customerName}
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wider text-neutral-500">
              Phone
            </dt>
            <dd className="mt-0.5 font-semibold text-neutral-900">
              {submitted.customerPhone}
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wider text-neutral-500">
              Material &amp; Qty
            </dt>
            <dd className="mt-0.5 font-semibold text-neutral-900">
              {submitted.materialName} — {submitted.quantity} × {submitted.unit}
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wider text-neutral-500">
              Estimated Total
            </dt>
            <dd className="mt-0.5 font-display text-lg font-extrabold text-[#774936]">
              {inrFormatter.format(submitted.total)}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-xs uppercase tracking-wider text-neutral-500">
              Delivery Location
            </dt>
            <dd className="mt-0.5 font-medium text-neutral-700">
              {submitted.location}
            </dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <a
            href={submitted.waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#774936] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#613A2A]"
          >
            <MessageCircle className="h-4 w-4" />
            Open WhatsApp Again
          </a>
          <a
            href={telHref}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#D6C7BC] bg-[#F7F2EE] px-5 py-3 text-sm font-semibold text-[#2B211B] transition hover:border-[#774936] hover:bg-[#E3D5CA]"
          >
            <Phone className="h-4 w-4 text-[#774936]" />
            Call {phone}
          </a>
        </div>

        <button
          type="button"
          onClick={() => setSubmitted(null)}
          className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#6E5D52] transition hover:text-[#774936]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Modify or send another quote
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-[#D6C7BC] bg-white p-4 shadow-xl shadow-[#2B211B]/5 sm:p-8"
    >
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {/* Name */}
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#4A3B32]">
            Your Name
          </span>
          <div className="relative">
            <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8E7D72]" />
            <input
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="e.g. Karthik Kumar"
              className="w-full rounded-xl border border-[#D6C7BC] bg-[#F7F2EE] py-3 pl-10 pr-4 text-base text-[#2B211B] placeholder-[#9B8B80] outline-none transition focus:border-[#774936] focus:bg-white focus:ring-2 focus:ring-[#774936]/25 sm:text-sm"
            />
          </div>
        </label>

        {/* Phone */}
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#4A3B32]">
            Phone Number
          </span>
          <div className="relative">
            <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8E7D72]" />
            <input
              type="tel"
              required
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="+91 98423 13766"
              className="w-full rounded-xl border border-[#D6C7BC] bg-[#F7F2EE] py-3 pl-10 pr-4 text-base text-[#2B211B] placeholder-[#9B8B80] outline-none transition focus:border-[#774936] focus:bg-white focus:ring-2 focus:ring-[#774936]/25 sm:text-sm"
            />
          </div>
        </label>

        {/* Material */}
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#4A3B32]">
            Select Material
          </span>
          <select
            value={selectedMaterial?.id ?? ""}
            onChange={(e) => handleMaterialChange(e.target.value)}
            required
            className="w-full rounded-xl border border-[#D6C7BC] bg-[#F7F2EE] px-4 py-3 text-base text-[#2B211B] outline-none transition focus:border-[#774936] focus:bg-white focus:ring-2 focus:ring-[#774936]/25 sm:text-sm"
          >
            {materials.map((m) => {
              const cheapest =
                m.variants && m.variants.length > 0
                  ? m.variants.reduce((best, variant) =>
                      variant.price < best.price ? variant : best
                    )
                  : null;
              const label = cheapest
                ? `${m.name} — from ${inrFormatter.format(cheapest.price)} / ${cheapest.unit}`
                : `${m.name} — ${inrFormatter.format(m.price)} / ${m.unit}`;
              return (
                <option key={m.id} value={m.id}>
                  {label}
                </option>
              );
            })}
          </select>
        </label>

        {/* Variant / Brand */}
        {hasVariants && (
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#4A3B32]">
              Select Variant / Brand
            </span>
            <select
              value={activeVariant?.id ?? ""}
              onChange={(e) => setVariantId(e.target.value)}
              required
              className="w-full rounded-xl border border-[#D6C7BC] bg-[#F7F2EE] px-4 py-3 text-base text-[#2B211B] outline-none transition focus:border-[#774936] focus:bg-white focus:ring-2 focus:ring-[#774936]/25 sm:text-sm"
            >
              {variants.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name} — {inrFormatter.format(v.price)} / {v.unit}
                </option>
              ))}
            </select>
          </label>
        )}

        {/* Quantity */}
        <label className={hasVariants ? "block sm:col-span-2" : "block"}>
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#4A3B32]">
            Quantity ({activeUnit})
          </span>
          <input
            type="number"
            min="1"
            step="any"
            required
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            className="w-full rounded-xl border border-[#D6C7BC] bg-[#F7F2EE] px-4 py-3 text-base text-[#2B211B] outline-none transition focus:border-[#774936] focus:bg-white focus:ring-2 focus:ring-[#774936]/25 sm:text-sm"
          />
        </label>

        {/* Delivery Location */}
        <label className="block sm:col-span-2">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#4A3B32]">
            Delivery Location / Site Address
          </span>
          <div className="relative">
            <MapPin className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#8E7D72]" />
            <textarea
              required
              rows={2}
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Area, landmark, or site address for tipper unloading"
              className="w-full resize-none rounded-xl border border-[#D6C7BC] bg-[#F7F2EE] py-3 pl-10 pr-4 text-base text-[#2B211B] placeholder-[#9B8B80] outline-none transition focus:border-[#774936] focus:bg-white focus:ring-2 focus:ring-[#774936]/25 sm:text-sm"
            />
          </div>
        </label>
      </div>

      {/* Live estimate bar */}
      <div className="mt-6 flex flex-col gap-3 rounded-xl border border-[#774936]/30 bg-[#EFE5DD] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#774936]/15 text-[#774936]">
            <Calculator className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#774936]">
              Estimated Total
            </p>
            <p className="text-xs text-[#5C4D43]">
              {selectedMaterial
                ? `${inrFormatter.format(activePrice)} × ${parsedQty} (${activeUnit})`
                : "Select a material"}
            </p>
          </div>
        </div>
        <div className="font-display text-2xl font-extrabold tracking-tight text-[#774936] sm:text-3xl">
          {inrFormatter.format(estimatedTotal)}
        </div>
      </div>

      <p className="mt-2.5 text-[11px] text-[#6E5D52]">
        * Final amount confirmed on WhatsApp or call based on unloading site
        distance and exact load weight.
      </p>

      {/* Actions */}
      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <button
          type="submit"
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#774936] px-6 py-3.5 text-sm font-bold text-white shadow-md shadow-[#774936]/25 transition hover:bg-[#613A2A] focus:outline-none focus:ring-2 focus:ring-[#774936] focus:ring-offset-2 focus:ring-offset-white"
        >
          <MessageCircle className="h-4 w-4" strokeWidth={2.2} />
          Send Quote on WhatsApp
        </button>
        <a
          href={telHref}
          className="flex items-center justify-center gap-2 rounded-xl border border-[#D6C7BC] bg-[#F7F2EE] px-5 py-3.5 text-sm font-semibold text-[#2B211B] transition hover:border-[#774936] hover:bg-[#E3D5CA]"
        >
          <Phone className="h-4 w-4 text-[#774936]" />
          Call Now
        </a>
      </div>
    </form>
  );
}
