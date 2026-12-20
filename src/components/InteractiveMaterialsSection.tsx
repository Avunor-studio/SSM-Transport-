"use client";

import { useMemo, useState } from "react";
import { ShieldCheck } from "lucide-react";
import type { CategoryItem } from "@/lib/categories";
import type { Material, MaterialCategory } from "@/lib/materials";
import { MaterialCard } from "@/components/MaterialCard";

interface InteractiveMaterialsSectionProps {
  materials: Material[];
  categories: CategoryItem[];
  whatsappNumber: string;
  formattedUpdated: string;
}

type CategoryFilter = "all" | MaterialCategory;

function resolveCategory(material: Material): MaterialCategory {
  const explicit = material.category?.trim();
  if (explicit) return explicit;
  if (material.id === "m-sand" || material.id === "p-sand") return "sand";
  if (material.id === "gravel") return "aggregate";
  if (material.id === "bricks" || material.id === "cement") return "masonry";
  return "other";
}

function matchesFilter(
  material: Material,
  filter: CategoryFilter,
  knownCategoryIds: Set<string>
): boolean {
  if (filter === "all") return true;
  const resolved = resolveCategory(material);
  const bucket = knownCategoryIds.has(resolved) ? resolved : "other";
  return bucket === filter;
}

export function InteractiveMaterialsSection({
  materials,
  categories,
  whatsappNumber,
  formattedUpdated,
}: InteractiveMaterialsSectionProps) {
  const [activeFilter, setActiveFilter] = useState<CategoryFilter>("all");

  const knownCategoryIds = useMemo(
    () => new Set(categories.map((cat) => cat.id)),
    [categories]
  );

  const filterTabs = useMemo<{ id: CategoryFilter; label: string }[]>(() => {
    const tabs: { id: CategoryFilter; label: string }[] = [
      { id: "all", label: `All Materials (${materials.length})` },
      ...categories.map((cat) => ({ id: cat.id, label: cat.label })),
    ];
    if (materials.some((m) => !knownCategoryIds.has(resolveCategory(m)))) {
      tabs.push({ id: "other", label: "Other Supplies" });
    }
    return tabs;
  }, [materials, categories, knownCategoryIds]);

  const filtered = useMemo(
    () => materials.filter((m) => matchesFilter(m, activeFilter, knownCategoryIds)),
    [materials, activeFilter, knownCategoryIds]
  );

  return (
    <section id="materials" className="scroll-mt-16 bg-[#E3D5CA] py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#774936]">
              Our Products &amp; Daily Rate Board
            </p>
            <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[#2B211B] sm:text-4xl">
              Live Material Prices
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[#5C4D43] sm:text-base">
              Filter by category, adjust your unit quantity right on the card,
              and tap <strong className="font-semibold text-[#2B211B]">Order</strong>{" "}
              to send a pre-filled WhatsApp booking.
            </p>
          </div>
          <div className="inline-flex w-fit items-center gap-2 rounded-xl border border-[#D6C7BC] bg-white px-4 py-2 text-xs font-medium text-[#4A3B32] shadow-sm">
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
                    ? "bg-[#774936] text-white shadow-md shadow-[#774936]/30"
                    : "border border-[#D6C7BC] bg-white text-[#4A3B32] hover:border-[#774936] hover:text-[#2B211B]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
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
