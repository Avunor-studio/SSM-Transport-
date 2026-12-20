"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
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
    id: "blue-metal",
    title: "20mm & 40mm Blue Metal",
    subtitle: "Uniformly graded crushed aggregates for slabs, foundations & roads",
    tag: "Blue Metal",
    image: "/images/blue-metal.jpg",
  },
  {
    id: "gravel",
    title: "Natural Brown Gravel Sand",
    subtitle: "Brown sandy soil with rough stones for basement filling & sub-base",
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

const SWIPE_THRESHOLD_PX = 40;
const SMOOTH_EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

export function MotionGallery3D() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [containerWidth, setContainerWidth] = useState(640);

  const stageRef = useRef<HTMLDivElement>(null);
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
  const swipedRef = useRef(false);

  // Measure stage width for responsive 3D coverflow spacing
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const updateWidth = (width: number) => {
      if (width > 0) {
        setContainerWidth(width);
      }
    };

    updateWidth(el.getBoundingClientRect().width);

    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        updateWidth(entry.contentRect.width);
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Automatically pause auto-play when user prefers reduced motion
  useEffect(() => {
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handleChange = () => {
      setPrefersReducedMotion(mql.matches);
      if (mql.matches) {
        setIsPlaying(false);
      }
    };
    handleChange();
    mql.addEventListener("change", handleChange);
    return () => mql.removeEventListener("change", handleChange);
  }, []);

  useEffect(() => {
    if (!isPlaying || isHovered || prefersReducedMotion) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 3400);
    return () => clearInterval(timer);
  }, [isPlaying, isHovered, prefersReducedMotion]);

  const goPrev = () =>
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  const goNext = () =>
    setActiveIndex((prev) => (prev + 1) % slides.length);

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    pointerStartRef.current = { x: e.clientX, y: e.clientY };
    swipedRef.current = false;
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const start = pointerStartRef.current;
    pointerStartRef.current = null;
    if (!start) return;

    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;

    if (Math.abs(dx) >= SWIPE_THRESHOLD_PX && Math.abs(dx) > Math.abs(dy)) {
      swipedRef.current = true;
      if (dx < 0) {
        goNext();
      } else {
        goPrev();
      }
    }
  };

  const handlePointerCancel = () => {
    pointerStartRef.current = null;
  };

  const stepX = Math.min(260, containerWidth * 0.42);
  const depthStep = containerWidth < 480 ? 95 : 130;
  const maxRotateY = containerWidth < 480 ? -18 : -24;

  return (
    <section className="relative overflow-x-clip border-b border-[#D6C7BC] bg-gradient-to-b from-[#E3D5CA] via-[#F7F2EE] to-[#E3D5CA] py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#774936] sm:text-xs sm:tracking-[0.2em]">
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              3D Motion Material &amp; Fleet Showcase
            </p>
            <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-[#2B211B] sm:text-4xl">
              Real Materials. Real Lorries. In Motion.
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              aria-label={isPlaying ? "Pause 3D motion" : "Play 3D motion"}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#D6C7BC] bg-white px-3.5 text-xs font-semibold text-[#4A3B32] shadow-xs transition hover:border-[#774936] hover:text-[#2B211B] cursor-pointer"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5 text-[#774936]" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 text-[#774936]" />
                  <span>Play</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous slide"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#D6C7BC] bg-white text-[#2B211B] shadow-xs transition hover:border-[#774936] hover:bg-[#EFE5DD] cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next slide"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#D6C7BC] bg-white text-[#2B211B] shadow-xs transition hover:border-[#774936] hover:bg-[#EFE5DD] cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* 3D Perspective Stage */}
        <div
          ref={stageRef}
          className="relative mt-8 h-[320px] w-full touch-pan-y select-none [perspective:1400px] sm:mt-10 sm:h-[400px] lg:h-[430px]"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
        >
          <div className="relative flex h-full w-full items-center justify-center [transform-style:preserve-3d]">
            {slides.map((slide, idx) => {
              let offset = idx - activeIndex;
              if (offset > slides.length / 2) offset -= slides.length;
              if (offset < -slides.length / 2) offset += slides.length;

              const absOffset = Math.abs(offset);
              const isVisible = absOffset <= 2;
              const isCenter = offset === 0;

              const translateX = offset * stepX;
              const translateZ = isCenter ? 60 : -absOffset * depthStep;
              const rotateY = offset * maxRotateY;
              const scale = isCenter ? 1 : Math.max(0.72, 1 - absOffset * 0.14);
              const opacity = !isVisible
                ? 0
                : isCenter
                  ? 1
                  : Math.max(0.45, 1 - absOffset * 0.25);

              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => {
                    if (swipedRef.current) {
                      swipedRef.current = false;
                      return;
                    }
                    setActiveIndex(idx);
                  }}
                  aria-label={`View ${slide.title}`}
                  style={{
                    transform: `translate3d(${translateX}px, 0px, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                    opacity,
                    zIndex: 20 - absOffset,
                    pointerEvents: isVisible ? "auto" : "none",
                    transitionTimingFunction: SMOOTH_EASE,
                  }}
                  className={`absolute w-[88%] max-w-[340px] overflow-hidden rounded-3xl border bg-white text-left shadow-2xl transition-[transform,opacity,border-color,box-shadow] duration-700 will-change-transform cursor-pointer sm:w-[78%] sm:max-w-[460px] lg:max-w-[500px] ${
                    isCenter
                      ? "border-[#774936] shadow-[#774936]/25 ring-2 ring-[#774936]/30"
                      : "border-[#D6C7BC] shadow-[#2B211B]/10"
                  }`}
                >
                  <div className="relative aspect-[16/9] w-full overflow-hidden">
                    <img
                      src={slide.image}
                      alt={slide.title}
                      draggable={false}
                      style={{ transitionTimingFunction: SMOOTH_EASE }}
                      className={`h-full w-full object-cover transition-transform duration-1000 will-change-transform ${
                        isCenter ? "scale-105" : "scale-100"
                      }`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
                    <span className="absolute left-3.5 top-3.5 rounded-full border border-[#774936]/40 bg-[#EFE5DD]/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#774936] shadow-xs sm:left-4 sm:top-4 sm:px-3 sm:text-[11px]">
                      {slide.tag}
                    </span>
                  </div>

                  <div className="p-4 sm:p-5">
                    <h3 className="font-display text-base font-bold text-[#2B211B] sm:text-xl">
                      {slide.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#5C4D43] sm:text-sm">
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
              style={{ transitionTimingFunction: SMOOTH_EASE }}
              className={`h-2 rounded-full transition-[width,background-color] duration-300 cursor-pointer ${
                idx === activeIndex
                  ? "w-7 bg-[#774936]"
                  : "w-2 bg-[#C8B8AC] hover:bg-[#B09D90]"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
