"use client";

import { useMemo, useState, type MouseEvent } from "react";
import {
  ArrowUpRight,
  CheckCircle2,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  Truck,
} from "lucide-react";
import type { Material } from "@/lib/materials";

interface HeroInteractivePanelProps {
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

function getRecommendedTruck(qty: number, unit: string): string {
  if (unit.toLowerCase().includes("bag")) {
    if (qty <= 50) return "Pickup / Mini Van (Up to 2.5 Tons)";
    if (qty <= 200) return "6-Wheel Tipper (Up to 10 Tons)";
    return "Multi-Axle Heavy Truck (20+ Tons)";
  }
  if (qty <= 2) return "1–2 Unit Mini Tipper (Narrow Street Access)";
  if (qty <= 4) return "3–4 Unit Medium Tipper (Standard Site)";
  return "5–6+ Unit Heavy Tipper (Bulk Commercial)";
}

export function HeroInteractivePanel({
  materials,
  phone,
  whatsappNumber,
  companyName,
}: HeroInteractivePanelProps) {
  const defaultMaterial =
    materials.find((m) => m.id === "p-sand") ?? materials[0];
  const [selectedId, setSelectedId] = useState(defaultMaterial?.id ?? "");
  const [qty, setQty] = useState(2);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const selected = useMemo(
    () => materials.find((m) => m.id === selectedId) ?? materials[0],
    [materials, selectedId]
  );

  const total = selected ? selected.price * qty : 0;
  const cleanWa = whatsappNumber.replace(/\D/g, "");
  const telHref = `tel:${phone.replace(/[^\d+]/g, "")}`;

  const waUrl = selected
    ? `https://wa.me/${cleanWa}?text=${encodeURIComponent(
        `Hello ${companyName}, I want to book:\n• Material: ${selected.name}\n• Quantity: ${qty} × ${selected.unit}\n• Estimated Rate: ${inrFormatter.format(total)}\nPlease confirm dispatch availability.`
      )}`
    : `https://wa.me/${cleanWa}`;

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 6, ry: px * 7 });
  };

  const handleMouseLeave = () => setTilt({ rx: 0, ry: 0 });

  if (!selected) return null;

  return (
    <div
      className="[perspective:1200px]"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div
        className="relative overflow-hidden rounded-3xl border border-neutral-200/90 bg-white/95 p-6 shadow-2xl shadow-neutral-900/12 backdrop-blur-xl transition-transform duration-200 ease-out sm:p-7"
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transformStyle: "preserve-3d",
        }}
      >
        {/* Top gold accent bar */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#B8860B] via-[#D4AF37] to-[#E5C158]" />

        {/* Header */}
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9A7209]">
              Interactive Load Estimator
            </p>
            <h2 className="mt-0.5 font-display text-xl font-bold text-neutral-900">
              Instant Rate &amp; Truck Matcher
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Live Rates
          </span>
        </div>

        {/* Material Selector Pills */}
        <div className="mt-5">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-neutral-500">
            1. Choose Material
          </p>
          <div className="flex flex-wrap gap-2">
            {materials.map((m) => {
              const active = m.id === selected.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setQty(m.id === "cement" ? 50 : 2);
                    setSelectedId(m.id);
                  }}
                  className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? "bg-[#D4AF37] text-neutral-950 shadow-md shadow-[#D4AF37]/25 scale-[1.02]"
                      : "border border-neutral-200 bg-[#F9FAFB] text-neutral-700 hover:border-[#D4AF37] hover:bg-white"
                  }`}
                >
                  {m.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Quantity & Live Price Box */}
        <div className="mt-5 grid grid-cols-1 gap-4 rounded-2xl border border-neutral-200 bg-[#F9FAFB] p-4 sm:grid-cols-2 sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
              2. Quantity ({selected.unit})
            </p>
            <div className="mt-2 inline-flex items-center gap-2 rounded-xl border border-neutral-200 bg-white p-1 shadow-xs">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() =>
                  setQty((q) => Math.max(1, q - (selected.id === "cement" ? 10 : 1)))
                }
                className="flex h-8 w-8 items-center justify-center rounded-lg text-neutral-700 transition hover:bg-neutral-100 cursor-pointer"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-[3rem] text-center font-display text-lg font-bold text-neutral-900">
                {qty}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() =>
                  setQty((q) => q + (selected.id === "cement" ? 10 : 1))
                }
                className="flex h-8 w-8 items-center justify-center rounded-lg text-neutral-700 transition hover:bg-neutral-100 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="sm:text-right">
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
              Estimated Load Cost
            </p>
            <p className="mt-1 font-display text-3xl font-extrabold tracking-tight text-[#9A7209]">
              {inrFormatter.format(total)}
            </p>
            <p className="text-[11px] text-neutral-500">
              {inrFormatter.format(selected.price)} / {selected.unit}
            </p>
          </div>
        </div>

        {/* Recommended Vehicle */}
        <div className="mt-4 flex items-center gap-3 rounded-xl border border-[#D4AF37]/35 bg-[#FAF6E8] px-4 py-3">
          <Truck className="h-5 w-5 shrink-0 text-[#9A7209]" />
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8A6300]">
              Recommended Vehicle
            </p>
            <p className="truncate text-xs font-semibold text-neutral-900">
              {getRecommendedTruck(qty, selected.unit)}
            </p>
          </div>
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
        </div>

        {/* Actions */}
        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#D4AF37] px-5 py-3 text-sm font-bold text-neutral-950 shadow-md shadow-[#D4AF37]/25 transition hover:bg-[#C59B27]"
          >
            <MessageCircle className="h-4 w-4" strokeWidth={2.2} />
            <span>Book on WhatsApp</span>
            <ArrowUpRight className="h-4 w-4 opacity-80" />
          </a>
          <a
            href={telHref}
            className="flex items-center justify-center gap-2 rounded-xl border border-neutral-300 bg-white px-4 py-3 text-sm font-semibold text-neutral-900 transition hover:border-[#D4AF37] hover:bg-neutral-50"
          >
            <Phone className="h-4 w-4 text-[#9A7209]" />
            <span>Call</span>
          </a>
        </div>
      </div>
    </div>
  );
}
