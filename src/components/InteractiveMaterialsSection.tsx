"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ShieldCheck } from "lucide-react";
import type { CategoryItem } from "@/lib/categories";
import type { Material, MaterialCategory } from "@/lib/materials";
import { MaterialCard } from "@/components/MaterialCard";

gsap.registerPlugin(ScrollTrigger);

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
  const sectionRef = useRef<HTMLElement>(null);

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
    () =>
      materials.filter((m) => matchesFilter(m, activeFilter, knownCategoryIds)),
    [materials, activeFilter, knownCategoryIds]
  );

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from(".material-plate", {
        y: 20,
        opacity: 0,
        duration: 0.5,
        stagger: 0.05,
        ease: "power2.out",
        force3D: true,
        scrollTrigger: {
          trigger: ".materials-grid",
          start: "top 88%",
          once: true,
        },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="materials"
      className="surface-blush-merge scroll-mt-16 border-b border-[#DECBD0] py-16 text-[#181316] sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[#DECBD0] pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold text-[#8F3D4C]">
              Our Products &amp; Daily Rate Board
            </p>
            <h2 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#181316] sm:text-5xl">
              Live Material Prices
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[#52444B] sm:text-base">
              Filter by category, adjust your unit quantity right on the card,
              and tap{" "}
              <strong className="font-semibold text-[#181316]">Order</strong> to
              send a pre-filled WhatsApp booking.
            </p>
          </div>
          <div className="inline-flex w-fit items-center gap-2 border border-[#DECBD0] bg-white px-4 py-2 text-xs font-semibold text-[#181316]">
            <ShieldCheck className="h-4 w-4 text-[#15803D]" />
            <span>Last updated: {formattedUpdated}</span>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-6 flex flex-wrap items-center gap-2">
          {filterTabs.map((tab) => {
            const active = activeFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveFilter(tab.id)}
                className={`rounded-sm px-4 py-2 text-xs font-semibold transition-colors cursor-pointer sm:text-sm ${
                  active
                    ? "bg-[#181316] text-[#F7EBEC]"
                    : "border border-[#DECBD0] bg-white text-[#52444B] hover:border-[#181316] hover:text-[#181316]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="materials-grid mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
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
