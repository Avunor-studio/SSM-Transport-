"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowDown,
  ChevronRight,
  ExternalLink,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

interface HeroTruckStageProps {
  formattedUpdated: string;
  establishedYear: number;
  phone: string;
  telHref: string;
  defaultWaUrl: string;
  googleMapsUrl: string;
}

export function HeroTruckStage({
  formattedUpdated,
  establishedYear,
  phone,
  telHref,
  defaultWaUrl,
  googleMapsUrl,
}: HeroTruckStageProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLImageElement>(null);
  const truckGroupRef = useRef<HTMLDivElement>(null);
  const mobileTruckRef = useRef<HTMLDivElement>(null);
  const mobileDustRef = useRef<HTMLDivElement>(null);
  const truckImgRef = useRef<HTMLImageElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const dustRef = useRef<HTMLDivElement>(null);
  const topHeadRef = useRef<HTMLDivElement>(null);
  const leftFlankRef = useRef<HTMLDivElement>(null);
  const rightFlankRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      // Desktop (lg+): Pinned centered truck driving completely out of frame to the right
      mm.add("(min-width: 1024px)", () => {
        if (truckImgRef.current) {
          gsap.fromTo(
            truckImgRef.current,
            { x: -32, scale: 0.96, opacity: 0.9, force3D: true },
            {
              x: 0,
              scale: 1,
              opacity: 1,
              duration: 0.9,
              ease: "power3.out",
              force3D: true,
              clearProps: "opacity",
            }
          );
        }

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: "top 74px",
            end: "+=140%",
            pin: true,
            scrub: 0.8,
            anticipatePin: 1,
          },
        });

        // 1. Quarry background glides leftward as the truck accelerates forward
        if (bgRef.current) {
          tl.fromTo(
            bgRef.current,
            { xPercent: 0, scale: 1.07, force3D: true },
            { xPercent: -8, scale: 1.15, ease: "none", force3D: true },
            0
          );
        }

        // 2. Centered tipper truck accelerates forward & drives completely out of the right edge
        if (truckGroupRef.current) {
          tl.fromTo(
            truckGroupRef.current,
            { x: "0vw", y: "0vh", scale: 1, force3D: true },
            {
              x: "82vw",
              y: "5vh",
              scale: 1.28,
              ease: "power1.in",
              force3D: true,
            },
            0
          );
        }

        // 3. Heavy suspension roll over quarry gravel
        if (truckImgRef.current) {
          tl.to(
            truckImgRef.current,
            {
              keyframes: [
                { rotate: -0.7, y: -3, duration: 0.25 },
                { rotate: 0.5, y: 2, duration: 0.25 },
                { rotate: -0.4, y: -2, duration: 0.25 },
                { rotate: 0.2, y: 1, duration: 0.25 },
              ],
              ease: "none",
              force3D: true,
            },
            0
          );
        }

        // 4. Ground contact shadow stays locked beneath the 4 axles
        if (shadowRef.current) {
          tl.to(
            shadowRef.current,
            { scaleX: 1.12, opacity: 0.8, ease: "none", force3D: true },
            0
          );
        }

        // 5. Rear-axle sunlit quarry dust blooms as truck accelerates
        if (dustRef.current) {
          tl.fromTo(
            dustRef.current,
            { opacity: 0.14, scale: 0.85, xPercent: 0, force3D: true },
            {
              opacity: 0.78,
              scale: 1.6,
              xPercent: -24,
              ease: "power1.out",
              force3D: true,
            },
            0
          );
        }

        // 6. Right-flank stats clear swiftly before cab reaches them
        if (rightFlankRef.current) {
          tl.to(
            rightFlankRef.current,
            { x: 32, opacity: 0, duration: 0.22, ease: "power2.out", force3D: true },
            0
          );
        }
        if (leftFlankRef.current) {
          tl.to(
            leftFlankRef.current,
            { x: -18, opacity: 0.88, ease: "none", force3D: true },
            0
          );
        }
        if (topHeadRef.current) {
          tl.to(
            topHeadRef.current,
            { y: -10, ease: "none", force3D: true },
            0
          );
        }

        if (cueRef.current) {
          tl.to(cueRef.current, { opacity: 0, y: 6, duration: 0.18 }, 0);
        }
        if (progressBarRef.current) {
          tl.fromTo(
            progressBarRef.current,
            { scaleX: 0 },
            { scaleX: 1, ease: "none" },
            0
          );
        }
      });

      // Phones & Tablets (< 1024px): GPU-composited unpinned scroll drive — silky 60fps on every touch device
      mm.add("(max-width: 1023px)", () => {
        if (mobileTruckRef.current) {
          gsap.fromTo(
            mobileTruckRef.current,
            { xPercent: -6, opacity: 0.9, force3D: true },
            {
              xPercent: 0,
              opacity: 1,
              duration: 0.75,
              ease: "power2.out",
              force3D: true,
              clearProps: "opacity",
            }
          );
        }

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: "top 95px",
            end: "bottom 35%",
            scrub: 0.3,
          },
        });

        if (bgRef.current) {
          tl.fromTo(
            bgRef.current,
            { xPercent: 0, scale: 1.05, force3D: true },
            { xPercent: -7, scale: 1.12, ease: "none", force3D: true },
            0
          );
        }

        if (mobileTruckRef.current) {
          tl.fromTo(
            mobileTruckRef.current,
            { xPercent: 0, scale: 1, force3D: true },
            { xPercent: 115, scale: 1.12, ease: "none", force3D: true },
            0
          );
        }

        if (mobileDustRef.current) {
          tl.fromTo(
            mobileDustRef.current,
            { opacity: 0.1, scale: 0.85, force3D: true },
            { opacity: 0.7, scale: 1.35, ease: "none", force3D: true },
            0
          );
        }
      });

      // Subtle desktop-only mouse parallax on quarry background
      const finePointer = window.matchMedia("(pointer: fine)").matches;
      if (finePointer && bgRef.current) {
        const moveBgX = gsap.quickTo(bgRef.current, "x", {
          duration: 0.8,
          ease: "power2.out",
        });
        const moveBgY = gsap.quickTo(bgRef.current, "y", {
          duration: 0.8,
          ease: "power2.out",
        });
        const handleMove = (e: MouseEvent) => {
          const nx = e.clientX / window.innerWidth - 0.5;
          const ny = e.clientY / window.innerHeight - 0.5;
          moveBgX(-nx * 14);
          moveBgY(-ny * 8);
        };
        section.addEventListener("mousemove", handleMove, { passive: true });
        return () => {
          section.removeEventListener("mousemove", handleMove);
        };
      }
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative flex flex-col justify-between overflow-hidden border-b border-[#262F3A] bg-[#12161B] text-[#F5F5F2] lg:h-[calc(100svh-108px)] lg:min-h-[620px]"
    >
      {/* Layer 1: Sunlit Stone Quarry Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <img
          ref={bgRef}
          src="/images/hero-quarry-bg.jpg"
          alt=""
          className="h-full w-full scale-[1.06] object-cover object-center will-change-transform"
        />

        {/* High-Contrast Sky & Ground Vignette: keeps headline & bottom dock crisp while keeping the central quarry & truck bright */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(13, 17, 22, 0.94) 0%, rgba(13, 17, 22, 0.72) 26%, rgba(13, 17, 22, 0.22) 50%, rgba(13, 17, 22, 0.48) 76%, rgba(13, 17, 22, 0.94) 100%)",
          }}
        />
        <div
          className="absolute inset-0 hidden lg:block"
          style={{
            background:
              "linear-gradient(90deg, rgba(13, 17, 22, 0.86) 0%, rgba(13, 17, 22, 0.34) 24%, rgba(13, 17, 22, 0) 50%, rgba(13, 17, 22, 0.34) 76%, rgba(13, 17, 22, 0.84) 100%)",
          }}
        />
      </div>

      {/* Layer 2: Desktop Centered Real Tipper Truck Cutout (positioned clearly below headline) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 hidden items-center justify-center overflow-hidden lg:flex"
      >
        <div
          ref={truckGroupRef}
          className="relative mt-16 w-[41vw] max-w-[590px] will-change-transform xl:mt-18 xl:w-[40vw] xl:max-w-[620px]"
        >
          {/* Rear-Axle Sunlit Quarry Dust Plume */}
          <div
            ref={dustRef}
            className="absolute -left-[16%] bottom-[3%] h-[46%] w-[52%] rounded-full opacity-15 blur-2xl will-change-transform"
            style={{
              background:
                "radial-gradient(ellipse at center, rgba(226, 202, 166, 0.82) 0%, rgba(196, 170, 134, 0.38) 52%, transparent 78%)",
            }}
          />

          {/* Ground Contact Shadow under all 4 axles */}
          <div
            ref={shadowRef}
            className="absolute bottom-[-3%] left-[5%] right-[6%] h-[15%] rounded-[100%] bg-black/80 blur-xl will-change-transform"
          />

          {/* Exact Real SSM Tipper Truck */}
          <img
            ref={truckImgRef}
            src="/images/hero-truck-cutout.png"
            alt="SSM Transport heavy-duty tipper truck loaded with M-Sand and blue metal"
            className="relative z-10 h-auto w-full select-none drop-shadow-[0_20px_26px_rgba(0,0,0,0.52)] will-change-transform"
          />
        </div>
      </div>

      {/* Layer 3: High-Contrast Surrounding Layout */}
      <div className="relative z-30 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-between px-3.5 pb-6 pt-5 min-[375px]:px-4 sm:px-6 sm:py-7 lg:px-8 lg:py-6">
        {/* TOP CENTER: Headline cleanly separated in dark sky band above the cab */}
        <div
          ref={topHeadRef}
          className="mx-auto max-w-4xl text-center will-change-transform"
        >
          <p className="text-[11px] font-semibold tracking-wide text-[#F4B63F] sm:text-sm">
            Direct Quarry &amp; Yard Supply — Rates Updated {formattedUpdated}
          </p>
          <h1 className="mt-1.5 font-display text-[32px] font-bold leading-[0.98] tracking-tight text-white drop-shadow-[0_3px_16px_rgba(0,0,0,0.75)] min-[375px]:text-[36px] sm:text-5xl lg:text-[58px] xl:text-[64px]">
            Construction Material Suppliers &amp; Tipper Transport in Erode
          </h1>
        </div>

        {/* MOBILE & TABLET CENTERED MOVING TRUCK (< lg) */}
        <div className="relative my-4 flex items-center justify-center overflow-hidden py-2 sm:my-6 lg:hidden">
          <div
            ref={mobileTruckRef}
            className="relative mx-auto w-[90%] max-w-[440px] will-change-transform sm:w-[78%]"
          >
            <div
              ref={mobileDustRef}
              className="pointer-events-none absolute -left-[12%] bottom-[2%] h-[42%] w-[48%] rounded-full opacity-10 blur-xl will-change-transform"
              style={{
                background:
                  "radial-gradient(ellipse at center, rgba(226, 202, 166, 0.8) 0%, rgba(196, 170, 134, 0.35) 55%, transparent 80%)",
              }}
            />
            <div className="pointer-events-none absolute bottom-[-4%] left-[6%] right-[6%] h-[16%] rounded-[100%] bg-black/80 blur-lg" />
            <img
              src="/images/hero-truck-cutout.png"
              alt="SSM Transport heavy-duty tipper truck loaded with M-Sand and blue metal"
              className="relative z-10 h-auto w-full select-none drop-shadow-[0_14px_20px_rgba(0,0,0,0.5)]"
            />
          </div>
        </div>

        {/* MIDDLE FLANKS: High-Contrast Frosted Basalt Plates so text NEVER merges with quarry background */}
        <div className="my-auto flex flex-col items-stretch justify-between gap-3.5 sm:gap-4 lg:flex-row lg:items-center">
          {/* Left Flank Copy Plate */}
          <div
            ref={leftFlankRef}
            className="rounded-sm border border-white/12 bg-[#10141A]/80 p-3.5 shadow-lg shadow-black/30 backdrop-blur-md will-change-transform sm:p-4 lg:max-w-[275px] xl:max-w-[300px]"
          >
            <p className="text-[13px] leading-relaxed text-[#EFF2F6] sm:text-sm">
              Supplying{" "}
              <strong className="font-semibold text-white">
                M-Sand, P-Sand, Gravel, Bricks &amp; Cement
              </strong>{" "}
              in and around{" "}
              <strong className="font-semibold text-white">
                Erode, Tirupur &amp; Namakkal
              </strong>{" "}
              since{" "}
              <strong className="font-semibold text-white">
                {establishedYear}
              </strong>{" "}
              — direct quarry-to-site tipper delivery with transparent daily
              rates and verified unit loads.
            </p>

            <a
              href="#materials"
              className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#F4B63F] transition hover:text-[#FFD06B] sm:text-sm"
            >
              Explore all material rates &amp; specs
              <ChevronRight className="h-4 w-4" />
            </a>
          </div>

          {/* Right Flank Stats Plate */}
          <div
            ref={rightFlankRef}
            className="grid w-full grid-cols-3 divide-x divide-white/15 rounded-sm border border-white/12 bg-[#10141A]/80 p-3 shadow-lg shadow-black/30 backdrop-blur-md will-change-transform lg:w-auto lg:min-w-[190px] lg:grid-cols-1 lg:divide-x-0 lg:divide-y lg:px-5 lg:py-4 lg:text-right"
          >
            <div className="pr-2 lg:pb-3 lg:pr-0">
              <p className="font-display text-xl font-bold text-[#F4B63F] tabular-nums min-[375px]:text-2xl sm:text-3xl">
                Since {establishedYear}
              </p>
              <p className="text-[11px] text-[#DCE2EA] sm:text-xs">
                Trusted Supplier
              </p>
            </div>
            <div className="px-2 lg:px-0 lg:py-3">
              <p className="font-display text-xl font-bold text-white min-[375px]:text-2xl sm:text-3xl">
                Same Day
              </p>
              <p className="text-[11px] text-[#DCE2EA] sm:text-xs">
                Site Dispatch
              </p>
            </div>
            <div className="pl-2 lg:pl-0 lg:pt-3">
              <p className="font-display text-xl font-bold text-white tabular-nums min-[375px]:text-2xl sm:text-3xl">
                100%
              </p>
              <p className="text-[11px] text-[#DCE2EA] sm:text-xs">
                Verified Weight
              </p>
            </div>
          </div>
        </div>

        {/* BOTTOM ACTION DOCK: Clean touch targets on all phones, centered row on desktop */}
        <div className="mt-4 flex flex-col items-stretch justify-between gap-2.5 border-t border-white/15 pt-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3 lg:mt-0 lg:pt-3.5">
          <div className="grid grid-cols-1 gap-2 min-[400px]:grid-cols-2 sm:flex sm:flex-wrap sm:items-center sm:gap-2.5">
            <a
              href={defaultWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-sm bg-[#E89B1E] px-5 py-2.5 text-sm font-bold text-[#12161B] shadow-lg shadow-black/30 transition hover:bg-[#F4AE33] min-[400px]:col-span-2 sm:col-span-1 sm:px-6"
            >
              <MessageCircle className="h-4 w-4 shrink-0" strokeWidth={2.3} />
              <span>Order on WhatsApp</span>
            </a>
            <a
              href={telHref}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-sm border border-white/25 bg-[#10141A]/88 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur-md transition hover:border-[#E89B1E] hover:text-[#F4B63F] sm:px-5 sm:text-sm"
            >
              <Phone className="h-4 w-4 shrink-0 text-[#E89B1E]" />
              <span className="tabular-nums">Call {phone}</span>
            </a>
            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-sm border border-white/25 bg-[#10141A]/88 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur-md transition hover:border-[#E89B1E] hover:text-[#F4B63F] sm:px-5 sm:text-sm"
            >
              <MapPin className="h-4 w-4 shrink-0 text-[#E89B1E]" />
              <span>Google Maps</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#E89B1E]" />
            </a>
          </div>

          <div
            ref={cueRef}
            className="hidden items-center gap-2 text-xs font-medium text-[#E4E8EE] lg:inline-flex"
          >
            <span>Scroll to drive tipper out of yard</span>
            <ArrowDown className="h-3.5 w-3.5 text-[#E89B1E]" />
          </div>
        </div>
      </div>

      {/* Bottom Scroll-Drive Progress Bar */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-30 hidden h-[3px] bg-white/10 lg:block"
      >
        <div
          ref={progressBarRef}
          className="h-full origin-left bg-[#E89B1E]"
          style={{ transform: "scaleX(0)" }}
        />
      </div>
    </section>
  );
}
