"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import {
  ArrowUpRight,
  Boxes,
  BrickWall,
  ChevronDown,
  Layers,
  MessageCircle,
  Minus,
  Mountain,
  Package,
  Plus,
} from "lucide-react";
import type { Material } from "@/lib/materials";

interface MaterialCardProps {
  material: Material;
  whatsappNumber: string;
  index?: number;
}

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

function getMaterialVisual(id: string) {
  switch (id) {
    case "m-sand":
      return {
        icon: Mountain,
        code: "MS-01",
        tag: "Concreting",
        image: "/images/m-sand.jpg",
        specs:
          "Double water-washed VSI crushed granite sand. Ideal for RCC slabs, columns, beams, and block masonry.",
      };
    case "p-sand":
      return {
        icon: Layers,
        code: "PS-02",
        tag: "Plastering",
        image: "/images/p-sand.jpg",
        specs:
          "Ultra-fine sieved, silt-free plastering sand. Delivers smooth wall finishes without shrinkage cracks.",
      };
    case "blue-metal":
      return {
        icon: Boxes,
        code: "BM-03",
        tag: "Aggregate",
        image: "/images/blue-metal.jpg",
        specs:
          "Uniformly graded Chips (6mm), 1/2 Jally (12mm), 3/4 Jally (20mm), 1.5 Jally (40mm), and Rough Stone for slabs, foundations, and roads.",
      };
    case "gravel":
      return {
        icon: Boxes,
        code: "GR-04",
        tag: "Filling & Base",
        image: "/images/gravel.jpg",
        specs:
          "Natural brown gravel sand mixed with rough quarry stones for basement filling, site leveling, and road sub-base.",
      };
    case "bricks":
      return {
        icon: BrickWall,
        code: "BR-04",
        tag: "Masonry",
        image: "/images/bricks.jpg",
        specs:
          "Kiln-fired first-class red clay & high-density fly ash bricks. Clean edges for faster mortar laying.",
      };
    case "cement":
      return {
        icon: Package,
        code: "CM-05",
        tag: "Binding",
        image: "/images/cement.jpg",
        specs:
          "Fresh batch UltraTech, Ramco, and Priya 50kg bags stored in moisture-free godowns for maximum setting strength.",
      };
    default:
      return {
        icon: Boxes,
        code: "MT-00",
        tag: "Bulk Supply",
        image: "/images/about-aggregates.jpg",
        specs:
          "Verified quarry-direct construction material delivered with standardized load measurement.",
      };
  }
}

export function MaterialCard({ material, whatsappNumber }: MaterialCardProps) {
  const variants = material.variants ?? [];
  const hasVariants = variants.length > 0;

  const [selectedVariantId, setSelectedVariantId] = useState(
    variants[0]?.id ?? ""
  );
  const [qty, setQty] = useState(material.id === "cement" ? 50 : 1);
  const [showSpecs, setShowSpecs] = useState(false);

  const activeVariant = hasVariants
    ? variants.find((v) => v.id === selectedVariantId) ?? variants[0]
    : null;
  const activePrice = activeVariant ? activeVariant.price : material.price;
  const activeUnit = activeVariant ? activeVariant.unit : material.unit;
  const activeSubtitle = activeVariant
    ? activeVariant.subtitle
    : material.subtitle;
  const displayName = activeVariant
    ? `${material.name} (${activeVariant.name})`
    : material.name;

  const articleRef = useRef<HTMLElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);
  const canHoverTiltRef = useRef(false);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const mql = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)"
    );
    const update = () => {
      canHoverTiltRef.current = mql.matches;
      if (!mql.matches && articleRef.current && glareRef.current) {
        articleRef.current.style.transform = "rotateX(0deg) rotateY(0deg)";
        glareRef.current.style.opacity = "0";
      }
    };
    update();
    mql.addEventListener("change", update);
    return () => {
      mql.removeEventListener("change", update);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const { icon: Icon, code, tag, image, specs } = getMaterialVisual(
    material.id
  );
  const unitPrice = inrFormatter.format(activePrice);
  const totalPrice = inrFormatter.format(activePrice * qty);
  const step = material.id === "cement" ? 10 : 1;

  const cleanWa = whatsappNumber.replace(/\D/g, "");
  const waMessage = encodeURIComponent(
    `Hello! I would like to order *${qty} × ${activeUnit}* of *${displayName}* (${unitPrice} / ${activeUnit}). Estimated total: *${totalPrice}*. Please share delivery availability.`
  );
  const waUrl = `https://wa.me/${cleanWa}?text=${waMessage}`;

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!canHoverTiltRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    const rotateY = (px - 0.5) * 6;
    const rotateX = (0.5 - py) * 6;
    const gx = px * 100;
    const gy = py * 100;

    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
    }

    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      if (articleRef.current) {
        articleRef.current.style.transform = `rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
      }
      if (glareRef.current) {
        glareRef.current.style.opacity = "0.18";
        glareRef.current.style.background = `radial-gradient(circle at ${gx.toFixed(1)}% ${gy.toFixed(1)}%, rgba(232, 155, 30, 0.24), transparent 58%)`;
      }
    });
  };

  const handleMouseLeave = () => {
    if (!canHoverTiltRef.current) return;
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (articleRef.current) {
      articleRef.current.style.transform = "rotateX(0deg) rotateY(0deg)";
    }
    if (glareRef.current) {
      glareRef.current.style.opacity = "0";
    }
  };

  return (
    <div
      className="material-plate group relative [perspective:1100px]"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <article
        ref={articleRef}
        className="relative flex h-full flex-col justify-between overflow-hidden border border-[#D8D6CE] bg-white p-4 transition-[transform,border-color,box-shadow] duration-200 ease-out hover:border-[#12161B] hover:shadow-xl hover:shadow-black/8 sm:p-5 will-change-transform"
        style={{
          transform: "rotateX(0deg) rotateY(0deg)",
          transformStyle: "preserve-3d",
        }}
      >
        {/* Dynamic subtle amber sheen */}
        <div
          ref={glareRef}
          className="pointer-events-none absolute inset-0 transition-opacity duration-200"
          style={{
            opacity: 0,
            background:
              "radial-gradient(circle at 50% 50%, rgba(232, 155, 30, 0.22), transparent 58%)",
          }}
        />

        {/* Real Material Photo Banner */}
        <div
          className="relative -mx-4 -mt-4 mb-4 aspect-[16/10] overflow-hidden border-b border-[#D8D6CE] bg-[#12161B] sm:-mx-5 sm:-mt-5 sm:aspect-[16/9]"
          style={{ transform: "translateZ(10px)" }}
        >
          <img
            src={image}
            alt={material.name}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#12161B]/70 via-[#12161B]/10 to-transparent" />
          <div className="absolute left-3.5 top-3.5 flex h-9 w-9 items-center justify-center bg-[#12161B]/90 text-[#E89B1E]">
            <Icon className="h-4.5 w-4.5" strokeWidth={2} />
          </div>
          <div className="absolute right-3.5 top-3.5 flex items-center gap-1.5">
            <span className="bg-[#12161B]/90 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#F5F5F2]">
              {code}
            </span>
            <span className="bg-[#E89B1E] px-2 py-0.5 text-[11px] font-bold text-[#12161B]">
              {tag}
            </span>
          </div>
        </div>

        {/* Name, subtitle & expandable spec */}
        <div className="relative" style={{ transform: "translateZ(12px)" }}>
          <h3 className="font-display text-2xl font-bold tracking-tight text-[#161B21]">
            {material.name}
          </h3>
          <p className="mt-1 text-sm leading-relaxed text-[#4E5866]">
            {activeSubtitle}
          </p>
          {material.id === "m-sand" ||
          material.id === "p-sand" ||
          material.id === "bricks" ||
          material.id === "cement" ? (
            <a
              href={`/materials/${material.id}`}
              className="mt-2 inline-flex text-sm font-semibold text-[#B4690E] transition hover:text-[#92530A] hover:underline"
            >
              Rates and units
            </a>
          ) : null}

          {hasVariants && (
            <div
              role="group"
              aria-label={`${material.name} variants`}
              className="mt-3 flex flex-wrap gap-1.5"
            >
              {variants.map((variant) => {
                const isSelected = activeVariant?.id === variant.id;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedVariantId(variant.id)}
                    className={`min-h-[32px] rounded-sm border px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                      isSelected
                        ? "border-[#12161B] bg-[#12161B] text-[#E89B1E]"
                        : "border-[#D8D6CE] bg-[#F3F2EE] text-[#161B21] hover:border-[#12161B]"
                    }`}
                  >
                    {variant.name}
                  </button>
                );
              })}
            </div>
          )}

          <button
            type="button"
            onClick={() => setShowSpecs((v) => !v)}
            className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#4E5866] transition hover:text-[#161B21] cursor-pointer"
          >
            <span>{showSpecs ? "Hide specs" : "Specs & applications"}</span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform duration-200 ${
                showSpecs ? "rotate-180" : ""
              }`}
            />
          </button>

          {showSpecs && (
            <p className="mt-2 border border-[#D8D6CE] bg-[#F3F2EE] p-3 text-xs leading-relaxed text-[#4E5866]">
              {specs}
            </p>
          )}
        </div>

        {/* Live Price + Interactive Qty Stepper */}
        <div
          className="relative mt-5 border border-[#D8D6CE] bg-[#F3F2EE] p-3.5"
          style={{ transform: "translateZ(16px)" }}
        >
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#4E5866]">
            <span className="truncate">
              Today&apos;s Rate
              {activeVariant ? (
                <span className="ml-1 font-semibold text-[#161B21]">
                  — {activeVariant.name}
                </span>
              ) : null}
            </span>
            <span className="inline-flex shrink-0 items-center gap-1.5 font-semibold text-[#15803D]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#15803D]" />
              In Stock
            </span>
          </div>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <span className="font-display text-3xl font-bold tracking-tight text-[#161B21] tabular-nums">
                {unitPrice}
              </span>
              <span className="ml-1 text-xs font-medium text-[#4E5866]">
                / {activeUnit}
              </span>
            </div>

            {/* Qty Stepper */}
            <div className="inline-flex shrink-0 items-center border border-[#D8D6CE] bg-white">
              <button
                type="button"
                aria-label={`Decrease ${displayName} quantity`}
                onClick={() => setQty((q) => Math.max(1, q - step))}
                className="flex h-9 w-9 items-center justify-center text-[#161B21] transition hover:bg-[#F3F2EE] sm:h-8 sm:w-8 cursor-pointer"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-[2.25rem] border-x border-[#D8D6CE] text-center font-mono text-xs font-bold text-[#161B21] tabular-nums">
                {qty}
              </span>
              <button
                type="button"
                aria-label={`Increase ${displayName} quantity`}
                onClick={() => setQty((q) => q + step)}
                className="flex h-9 w-9 items-center justify-center text-[#161B21] transition hover:bg-[#F3F2EE] sm:h-8 sm:w-8 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {qty > 1 && (
            <div className="mt-2.5 flex items-center justify-between border-t border-[#D8D6CE] pt-2 text-xs">
              <span className="text-[#4E5866]">
                Total ({qty} × {activeUnit})
              </span>
              <span className="font-display text-base font-bold text-[#161B21] tabular-nums">
                {totalPrice}
              </span>
            </div>
          )}
        </div>

        {/* Primary Action */}
        <div className="relative mt-4" style={{ transform: "translateZ(18px)" }}>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-2 rounded-sm bg-[#12161B] px-4 py-3 text-center text-sm font-bold text-[#F5F5F2] transition-colors hover:bg-[#E89B1E] hover:text-[#12161B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E89B1E]"
          >
            <MessageCircle className="h-4 w-4 shrink-0" strokeWidth={2.2} />
            <span className="min-w-0 truncate">
              {activeVariant
                ? qty > 1
                  ? `Order ${qty} ${activeUnit} — ${activeVariant.name}`
                  : `Order ${activeVariant.name}`
                : `Order ${qty > 1 ? `${qty} ${activeUnit}` : "on WhatsApp"}`}
            </span>
            <ArrowUpRight className="h-4 w-4 shrink-0 opacity-80" />
          </a>
        </div>
      </article>
    </div>
  );
}
