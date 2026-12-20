"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, Sparkles } from "lucide-react";

interface GallerySlide {
  id: string;
  title: string;
  subtitle: string;
  tag: string;
  image: string;
}

const slides: GallerySlide[] = [
  {
    id: "lorry-quarry",
    title: "Heavy-Duty Tipper Lorries",
    subtitle: "Direct quarry-to-site bulk hauling from 1 to 6+ units",
    tag: "Fleet",
    image: "/images/hero-transport.jpg",
  },
  {
    id: "m-sand",
    title: "Double-Washed M-Sand",
    subtitle: "VSI crushed granite sand for high-strength concrete slabs",
    tag: "M-Sand",
    image: "/images/m-sand.jpg",
  },
  {
    id: "p-sand",
    title: "Fine Sieved P-Sand",
    subtitle: "Smooth, silt-free plastering sand for crisp wall finishes",
    tag: "P-Sand",
    image: "/images/p-sand.jpg",
  },
  {
    id: "gravel",
    title: "20mm & 40mm Blue Metal Gravel",
    subtitle: "Uniformly graded aggregates for foundations & road work",
    tag: "Gravel",
    image: "/images/gravel.jpg",
  },
  {
    id: "bricks",
    title: "First-Class Bricks",
    subtitle: "Kiln-fired red clay & fly ash bricks palletized for zero breakage",
    tag: "Bricks",
    image: "/images/bricks.jpg",
  },
  {
    id: "cement",
    title: "OPC / PPC 53 Grade Cement",
    subtitle: "Fresh 50kg bags stored dry for rapid same-day dispatch",
    tag: "Cement",
    image: "/images/cement.jpg",
  },
  {
    id: "fleet-yard",
    title: "Ready-to-Dispatch Yard",
    subtitle: "Scheduled morning & afternoon delivery slots across the region",
    tag: "Logistics",
    image: "/images/fleet-delivery.jpg",
  },
];

export function MotionGallery3D() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (!isPlaying || isHovered) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 3400);
    return () => clearInterval(timer);
  }, [isPlaying, isHovered]);

  const goPrev = () =>
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  const goNext = () =>
    setActiveIndex((prev) => (prev + 1) % slides.length);

  return (
    <section className="relative overflow-hidden border-b border-neutral-200 bg-gradient-to-b from-[#F3F4F6] via-white to-[#F3F4F6] py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#9A7209]">
              <Sparkles className="h-3.5 w-3.5" />
              3D Motion Material &amp; Fleet Showcase
            </p>
            <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-neutral-900 sm:text-4xl">
              Real Materials. Real Lorries. In Motion.
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              aria-label={isPlaying ? "Pause 3D motion" : "Play 3D motion"}
              className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-300 bg-white px-3.5 py-2 text-xs font-semibold text-neutral-700 shadow-xs transition hover:border-[#D4AF37] hover:text-neutral-900 cursor-pointer"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5 text-[#9A7209]" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 text-[#9A7209]" />
                  <span>Play</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous slide"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-neutral-300 bg-white text-neutral-800 shadow-xs transition hover:border-[#D4AF37] hover:bg-[#FAF6E8] cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next slide"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-neutral-300 bg-white text-neutral-800 shadow-xs transition hover:border-[#D4AF37] hover:bg-[#FAF6E8] cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* 3D Perspective Stage */}
        <div
          className="relative mt-10 h-[340px] w-full [perspective:1400px] sm:h-[400px]"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          <div className="relative flex h-full w-full items-center justify-center [transform-style:preserve-3d]">
            {slides.map((slide, idx) => {
              let offset = idx - activeIndex;
              if (offset > slides.length / 2) offset -= slides.length;
              if (offset < -slides.length / 2) offset += slides.length;

              const absOffset = Math.abs(offset);
              const isVisible = absOffset <= 2;
              const isCenter = offset === 0;

              const translateX = offset * 260;
              const translateZ = isCenter ? 60 : -absOffset * 130;
              const rotateY = offset * -24;
              const scale = isCenter ? 1 : Math.max(0.72, 1 - absOffset * 0.14);
              const opacity = !isVisible ? 0 : isCenter ? 1 : Math.max(0.45, 1 - absOffset * 0.25);

              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`View ${slide.title}`}
                  style={{
                    transform: `translate3d(${translateX}px, 0px, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                    opacity,
                    zIndex: 20 - absOffset,
                    pointerEvents: isVisible ? "auto" : "none",
                  }}
                  className={`absolute w-[84%] max-w-[460px] overflow-hidden rounded-3xl border bg-white text-left shadow-2xl transition-all duration-700 ease-out cursor-pointer ${
                    isCenter
                      ? "border-[#D4AF37] shadow-[#D4AF37]/20 ring-2 ring-[#D4AF37]/30"
                      : "border-neutral-200/90 shadow-neutral-900/10"
                  }`}
                >
                  <div className="relative h-52 w-full overflow-hidden sm:h-64">
                    <img
                      src={slide.image}
                      alt={slide.title}
                      className={`h-full w-full object-cover transition-transform duration-1000 ${
                        isCenter ? "scale-105" : "scale-100"
                      }`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
                    <span className="absolute left-4 top-4 rounded-full border border-[#D4AF37]/60 bg-white/95 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#8A6300] shadow-xs">
                      {slide.tag}
                    </span>
                  </div>

                  <div className="p-5">
                    <h3 className="font-display text-lg font-bold text-neutral-900 sm:text-xl">
                      {slide.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-neutral-600 sm:text-sm">
                      {slide.subtitle}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Dots */}
        <div className="mt-6 flex items-center justify-center gap-2">
          {slides.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`Go to ${s.title}`}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === activeIndex
                  ? "w-7 bg-[#D4AF37]"
                  : "w-2 bg-neutral-300 hover:bg-neutral-400"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
