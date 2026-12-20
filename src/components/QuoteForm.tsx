"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  CheckCircle2,
  MapPin,
  MessageCircle,
  Phone,
  RotateCcw,
  User,
  Calculator,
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
  unitPrice: number;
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
  const [quantity, setQuantity] = useState("1");
  const [location, setLocation] = useState("");
  const [submitted, setSubmitted] = useState<SubmittedOrder | null>(null);

  const selectedMaterial = useMemo(
    () => materials.find((m) => m.id === materialId) ?? materials[0],
    [materials, materialId]
  );

  const parsedQty = Math.max(0, Number.parseFloat(quantity) || 0);
  const estimatedTotal = selectedMaterial
    ? selectedMaterial.price * parsedQty
    : 0;

  const cleanWa = whatsappNumber.replace(/\D/g, "");
  const telHref = `tel:${phone.replace(/[^\d+]/g, "")}`;

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedMaterial || parsedQty <= 0) return;

    const total = Math.round(selectedMaterial.price * parsedQty);
    const lines = [
      `Hello ${companyName}, I would like to request a quote/order:`,
      `• Material: ${selectedMaterial.name} (${inrFormatter.format(selectedMaterial.price)} / ${selectedMaterial.unit})`,
      `• Quantity: ${parsedQty} × ${selectedMaterial.unit}`,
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
      materialName: selectedMaterial.name,
      unit: selectedMaterial.unit,
      unitPrice: selectedMaterial.price,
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
            <dd className="mt-0.5 font-display text-lg font-extrabold text-[#9A7209]">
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
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#D4AF37] px-5 py-3 text-sm font-bold text-neutral-950 transition hover:bg-[#C59B27]"
          >
            <MessageCircle className="h-4 w-4" />
            Open WhatsApp Again
          </a>
          <a
            href={telHref}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-neutral-300 bg-neutral-100 px-5 py-3 text-sm font-semibold text-neutral-900 transition hover:border-[#D4AF37] hover:bg-neutral-200"
          >
            <Phone className="h-4 w-4 text-[#9A7209]" />
            Call {phone}
          </a>
        </div>

        <button
          type="button"
          onClick={() => setSubmitted(null)}
          className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 transition hover:text-[#9A7209]"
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
      className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-xl shadow-neutral-900/5 sm:p-8"
    >
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {/* Name */}
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-700">
            Your Name
          </span>
          <div className="relative">
            <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="e.g. Karthik Kumar"
              className="w-full rounded-xl border border-neutral-300 bg-[#F9FAFB] py-3 pl-10 pr-4 text-sm text-neutral-900 placeholder-neutral-400 outline-none transition focus:border-[#D4AF37] focus:bg-white focus:ring-2 focus:ring-[#D4AF37]/25"
            />
          </div>
        </label>

        {/* Phone */}
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-700">
            Phone Number
          </span>
          <div className="relative">
            <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              type="tel"
              required
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="+91 98423 13766"
              className="w-full rounded-xl border border-neutral-300 bg-[#F9FAFB] py-3 pl-10 pr-4 text-sm text-neutral-900 placeholder-neutral-400 outline-none transition focus:border-[#D4AF37] focus:bg-white focus:ring-2 focus:ring-[#D4AF37]/25"
            />
          </div>
        </label>

        {/* Material */}
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-700">
            Select Material
          </span>
          <select
            value={selectedMaterial?.id ?? ""}
            onChange={(e) => setMaterialId(e.target.value)}
            required
            className="w-full rounded-xl border border-neutral-300 bg-[#F9FAFB] px-4 py-3 text-sm text-neutral-900 outline-none transition focus:border-[#D4AF37] focus:bg-white focus:ring-2 focus:ring-[#D4AF37]/25"
          >
            {materials.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} — {inrFormatter.format(m.price)} / {m.unit}
              </option>
            ))}
          </select>
        </label>

        {/* Quantity */}
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-700">
            Quantity ({selectedMaterial?.unit ?? "Units"})
          </span>
          <input
            type="number"
            min="1"
            step="any"
            required
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            className="w-full rounded-xl border border-neutral-300 bg-[#F9FAFB] px-4 py-3 text-sm text-neutral-900 outline-none transition focus:border-[#D4AF37] focus:bg-white focus:ring-2 focus:ring-[#D4AF37]/25"
          />
        </label>

        {/* Delivery Location */}
        <label className="block sm:col-span-2">
          <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-700">
            Delivery Location / Site Address
          </span>
          <div className="relative">
            <MapPin className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-neutral-400" />
            <textarea
              required
              rows={2}
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Area, landmark, or site address for tipper unloading"
              className="w-full resize-none rounded-xl border border-neutral-300 bg-[#F9FAFB] py-3 pl-10 pr-4 text-sm text-neutral-900 placeholder-neutral-400 outline-none transition focus:border-[#D4AF37] focus:bg-white focus:ring-2 focus:ring-[#D4AF37]/25"
            />
          </div>
        </label>
      </div>

      {/* Live estimate bar */}
      <div className="mt-6 flex flex-col gap-3 rounded-xl border border-[#D4AF37]/40 bg-[#FAF6E8] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#D4AF37]/20 text-[#9A7209]">
            <Calculator className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#8A6300]">
              Estimated Total
            </p>
            <p className="text-xs text-neutral-600">
              {selectedMaterial
                ? `${inrFormatter.format(selectedMaterial.price)} × ${parsedQty} (${selectedMaterial.unit})`
                : "Select a material"}
            </p>
          </div>
        </div>
        <div className="font-display text-3xl font-extrabold tracking-tight text-[#9A7209]">
          {inrFormatter.format(estimatedTotal)}
        </div>
      </div>

      <p className="mt-2.5 text-[11px] text-neutral-500">
        * Final amount confirmed on WhatsApp or call based on unloading site
        distance and exact load weight.
      </p>

      {/* Actions */}
      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <button
          type="submit"
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#D4AF37] px-6 py-3.5 text-sm font-bold text-neutral-950 shadow-md shadow-[#D4AF37]/25 transition hover:bg-[#C59B27] focus:outline-none focus:ring-2 focus:ring-[#D4AF37] focus:ring-offset-2 focus:ring-offset-white"
        >
          <MessageCircle className="h-4 w-4" strokeWidth={2.2} />
          Send Quote on WhatsApp
        </button>
        <a
          href={telHref}
          className="flex items-center justify-center gap-2 rounded-xl border border-neutral-300 bg-neutral-100 px-5 py-3.5 text-sm font-semibold text-neutral-900 transition hover:border-[#D4AF37] hover:bg-neutral-200"
        >
          <Phone className="h-4 w-4 text-[#9A7209]" />
          Call Now
        </a>
      </div>
    </form>
  );
}
