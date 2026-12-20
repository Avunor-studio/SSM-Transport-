"use client";

import { useState, type MouseEvent } from "react";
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
        specs: "Double water-washed VSI crushed granite sand. Ideal for RCC slabs, columns, beams, and block masonry.",
      };
    case "p-sand":
      return {
        icon: Layers,
        code: "PS-02",
        tag: "Plastering",
        image: "/images/p-sand.jpg",
        specs: "Ultra-fine sieved, silt-free plastering sand. Delivers smooth wall finishes without shrinkage cracks.",
      };
    case "gravel":
      return {
        icon: Boxes,
        code: "GR-03",
        tag: "Aggregate",
        image: "/images/gravel.jpg",
        specs: "Uniformly graded 20mm & 40mm crushed blue metal. High compressive strength for foundations and roads.",
      };
    case "bricks":
      return {
        icon: BrickWall,
        code: "BR-04",
        tag: "Masonry",
        image: "/images/bricks.jpg",
        specs: "Kiln-fired first-class red clay & high-density fly ash bricks. Clean edges for faster mortar laying.",
      };
    case "cement":
      return {
        icon: Package,
        code: "CM-05",
        tag: "Binding",
        image: "/images/cement.jpg",
        specs: "Fresh batch OPC 53 & PPC 50kg bags stored in moisture-free godowns for maximum setting strength.",
      };
    default:
      return {
        icon: Boxes,
        code: "MT-00",
        tag: "Bulk Supply",
        image: "/images/about-aggregates.jpg",
        specs: "Verified quarry-direct construction material delivered with standardized load measurement.",
      };
  }
}

export function MaterialCard({ material, whatsappNumber }: MaterialCardProps) {
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 });
  const [qty, setQty] = useState(material.id === "cement" ? 50 : 1);
  const [showSpecs, setShowSpecs] = useState(false);

  const { icon: Icon, code, tag, image, specs } = getMaterialVisual(material.id);
  const unitPrice = inrFormatter.format(material.price);
  const totalPrice = inrFormatter.format(material.price * qty);
  const step = material.id === "cement" ? 10 : 1;

  const cleanWa = whatsappNumber.replace(/\D/g, "");
  const waMessage = encodeURIComponent(
    `Hello! I would like to order *${qty} × ${material.unit}* of *${material.name}* (${unitPrice} / ${material.unit}). Estimated total: *${totalPrice}*. Please share delivery availability.`
  );
  const waUrl = `https://wa.me/${cleanWa}?text=${waMessage}`;

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    const rotateY = (px - 0.5) * 10;
    const rotateX = (0.5 - py) * 10;

    setTilt({ rotateX, rotateY });
    setGlare({ x: px * 100, y: py * 100, opacity: 0.22 });
  };

  const handleMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0 });
    setGlare((prev) => ({ ...prev, opacity: 0 }));
  };

  return (
    <div
      className="group relative [perspective:1000px]"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <article
        className="relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-[#D6C7BC] bg-white p-6 shadow-md shadow-[#2B211B]/5 transition-[transform,border-color,box-shadow] duration-200 ease-out hover:border-[#CB997E] hover:shadow-xl hover:shadow-[#CB997E]/20"
        style={{
          transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
          transformStyle: "preserve-3d",
        }}
      >
        {/* Dynamic terracotta glare */}
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-200"
          style={{
            opacity: glare.opacity,
            background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(203, 153, 126, 0.28), transparent 60%)`,
          }}
        />

        {/* Top terracotta accent strip */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#CB997E]/0 via-[#CB997E] to-[#CB997E]/0 opacity-85 transition-opacity group-hover:opacity-100" />

        {/* Real Material Photo Banner */}
        <div
          className="relative -mx-6 -mt-6 mb-5 h-44 overflow-hidden border-b border-[#D6C7BC]"
          style={{ transform: "translateZ(14px)" }}
        >
          <img
            src={image}
            alt={material.name}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent" />
          <div className="absolute left-4 top-4 flex h-10 w-10 items-center justify-center rounded-xl border border-white/60 bg-white/95 text-[#8E5D43] shadow-md backdrop-blur-sm">
            <Icon className="h-5 w-5" strokeWidth={2} />
          </div>
          <div className="absolute right-4 top-4 flex items-center gap-1.5">
            <span className="rounded-full bg-white/90 px-2.5 py-0.5 font-mono text-[11px] font-semibold tracking-wider text-[#4A3B32] backdrop-blur-sm">
              {code}
            </span>
            <span className="rounded-full border border-[#CB997E]/50 bg-[#F5EBE2]/95 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#7A4B33] backdrop-blur-sm">
              {tag}
            </span>
          </div>
        </div>

        {/* Name, subtitle & expandable spec */}
        <div className="relative mt-5" style={{ transform: "translateZ(16px)" }}>
          <h3 className="font-display text-2xl font-bold tracking-tight text-[#2B211B]">
            {material.name}
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[#5C4D43]">
            {material.subtitle}
          </p>

          <button
            type="button"
            onClick={() => setShowSpecs((v) => !v)}
            className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-[#8E5D43] transition hover:text-[#6E442E] cursor-pointer"
          >
            <span>{showSpecs ? "Hide specs" : "Specs & applications"}</span>
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform duration-200 ${
                showSpecs ? "rotate-180" : ""
              }`}
            />
          </button>

          {showSpecs && (
            <p className="mt-2 rounded-xl border border-[#E3D5CA] bg-[#F7F2EE] p-3 text-xs leading-relaxed text-[#5C4D43]">
              {specs}
            </p>
          )}
        </div>

        {/* Live Price + Interactive Qty Stepper */}
        <div
          className="relative mt-5 rounded-xl border border-[#E3D5CA] bg-[#F7F2EE] p-4"
          style={{ transform: "translateZ(22px)" }}
        >
          <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-wider text-[#6E5D52]">
            <span>Today&apos;s Rate</span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              In Stock
            </span>
          </div>

          <div className="mt-1.5 flex items-baseline justify-between gap-2">
            <div>
              <span className="font-display text-2xl font-extrabold tracking-tight text-[#8E5D43]">
                {unitPrice}
              </span>
              <span className="ml-1 text-xs font-medium text-[#6E5D52]">
                / {material.unit}
              </span>
            </div>

            {/* Qty Stepper */}
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#D6C7BC] bg-white p-0.5 shadow-xs">
              <button
                type="button"
                aria-label={`Decrease ${material.name} quantity`}
                onClick={() => setQty((q) => Math.max(1, q - step))}
                className="flex h-7 w-7 items-center justify-center rounded-md text-[#2B211B] transition hover:bg-[#E3D5CA]/50 cursor-pointer"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-[2rem] text-center font-mono text-xs font-bold text-[#2B211B]">
                {qty}
              </span>
              <button
                type="button"
                aria-label={`Increase ${material.name} quantity`}
                onClick={() => setQty((q) => q + step)}
                className="flex h-7 w-7 items-center justify-center rounded-md text-[#2B211B] transition hover:bg-[#E3D5CA]/50 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {qty > 1 && (
            <div className="mt-2.5 flex items-center justify-between border-t border-[#D6C7BC]/70 pt-2 text-xs">
              <span className="text-[#6E5D52]">
                Total ({qty} × {material.unit})
              </span>
              <span className="font-display font-bold text-[#2B211B]">
                {totalPrice}
              </span>
            </div>
          )}
        </div>

        {/* CTA */}
        <div className="relative mt-4" style={{ transform: "translateZ(24px)" }}>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#CB997E] px-4 py-3 text-sm font-bold text-[#2B211B] shadow-md shadow-[#CB997E]/30 transition-all hover:bg-[#B88469] focus:outline-none focus:ring-2 focus:ring-[#CB997E] focus:ring-offset-2 focus:ring-offset-white"
          >
            <MessageCircle className="h-4 w-4" strokeWidth={2.2} />
            <span>
              Order {qty > 1 ? `${qty} ${material.unit}` : "on WhatsApp"}
            </span>
            <ArrowUpRight className="h-4 w-4 opacity-80" />
          </a>
        </div>
      </article>
    </div>
  );
}
