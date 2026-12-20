"use client";

import { useMemo, useState } from "react";
import { ShieldCheck } from "lucide-react";
import type { Material } from "@/lib/materials";
import { MaterialCard } from "@/components/MaterialCard";

interface InteractiveMaterialsSectionProps {
  materials: Material[];
  whatsappNumber: string;
  formattedUpdated: string;
}

type CategoryFilter = "all" | "sand" | "aggregate" | "masonry";

const filterTabs: { id: CategoryFilter; label: string }[] = [
  { id: "all", label: "All Materials (5)" },
  { id: "sand", label: "M-Sand & P-Sand" },
  { id: "aggregate", label: "Gravel & Aggregates" },
  { id: "masonry", label: "Bricks & Cement" },
];

function matchesFilter(id: string, filter: CategoryFilter): boolean {
  if (filter === "all") return true;
  if (filter === "sand") return id === "m-sand" || id === "p-sand";
  if (filter === "aggregate") return id === "gravel";
  if (filter === "masonry") return id === "bricks" || id === "cement";
  return true;
}

export function InteractiveMaterialsSection({
  materials,
  whatsappNumber,
  formattedUpdated,
}: InteractiveMaterialsSectionProps) {
  const [activeFilter, setActiveFilter] = useState<CategoryFilter>("all");

  const filtered = useMemo(
    () => materials.filter((m) => matchesFilter(m.id, activeFilter)),
    [materials, activeFilter]
  );

  return (
    <section id="materials" className="scroll-mt-16 py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#9A7209]">
              Our Products &amp; Daily Rate Board
            </p>
            <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-neutral-900 sm:text-4xl">
              Live Material Prices
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-neutral-600 sm:text-base">
              Filter by category, adjust your unit quantity right on the card,
              and tap <strong className="font-semibold text-neutral-900">Order</strong>{" "}
              to send a pre-filled WhatsApp booking.
            </p>
          </div>
          <div className="inline-flex w-fit items-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-2 text-xs font-medium text-neutral-700 shadow-sm">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            Last updated: {formattedUpdated}
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-7 flex flex-wrap items-center gap-2">
          {filterTabs.map((tab) => {
            const active = activeFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveFilter(tab.id)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition-all cursor-pointer sm:text-sm ${
                  active
                    ? "bg-[#D4AF37] text-neutral-950 shadow-md shadow-[#D4AF37]/25"
                    : "border border-neutral-200 bg-white text-neutral-700 hover:border-[#D4AF37] hover:text-neutral-900"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((material, idx) => (
            <MaterialCard
              key={material.id}
              material={material}
              whatsappNumber={whatsappNumber}
              index={idx}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
