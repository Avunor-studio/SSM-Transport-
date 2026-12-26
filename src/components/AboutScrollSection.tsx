"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PackageCheck, Scale, Truck, Zap } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

interface AboutScrollSectionProps {
  companyName: string;
  establishedYear: number;
  fullAddress: string;
}

const whyChooseUs = [
  {
    icon: Truck,
    title: "Direct In-House Fleet",
    description:
      "Own tipper lorries from 1-unit residential loads to 6-unit bulk commercial dispatches—no middlemen or broker delays.",
  },
  {
    icon: Scale,
    title: "Verified Measurement",
    description:
      "Weighbridge slips and standardized cubic-foot body measurements on every load of M-Sand, P-Sand, and Gravel.",
  },
  {
    icon: Zap,
    title: "Same-Day Site Dispatch",
    description:
      "Scheduled morning and afternoon delivery slots so your masonry and concreting crew never sits idle.",
  },
  {
    icon: PackageCheck,
    title: "Quarry-Grade Quality",
    description:
      "Double-washed sand, clean 1/2 Jelly, 3/4 Jelly & Chips aggregates, first-class bricks, and UltraTech, Ramco & Priya cement.",
  },
];

export function AboutScrollSection({
  companyName,
  establishedYear,
  fullAddress,
}: AboutScrollSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const photoRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      if (photoRef.current) {
        gsap.fromTo(
          photoRef.current,
          { scale: 1.09, yPercent: -3, force3D: true },
          {
            scale: 1,
            yPercent: 3,
            ease: "none",
            force3D: true,
            scrollTrigger: {
              trigger: section,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.35,
            },
          }
        );
      }

      gsap.from(".about-pillar", {
        y: 18,
        opacity: 0,
        duration: 0.5,
        stagger: 0.06,
        ease: "power2.out",
        force3D: true,
        scrollTrigger: {
          trigger: ".about-pillars-grid",
          start: "top 86%",
          once: true,
        },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="about"
      className="surface-blush-merge quarry-grid-light scroll-mt-16 border-b border-[#DECBD0] py-16 text-[#181316] sm:py-24"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        {/* Left Framed Quarry Yard Photograph */}
        <div className="lg:col-span-6">
          <div className="relative overflow-hidden border border-[#DECBD0] bg-white p-2 shadow-sm shadow-[#181316]/5">
            <div className="relative overflow-hidden bg-[#131115]">
              <img
                ref={photoRef}
                src="/images/about-aggregates.jpg"
                alt="M-Sand, P-Sand, Gravel, Bricks, and Cement stocked at SSM Transport yard"
                className="h-[260px] w-full object-cover will-change-transform sm:h-[380px] lg:h-[440px]"
              />
            </div>
            <div className="stage-plum-merge flex flex-wrap items-center justify-between gap-3 border-t border-[#DECBD0] px-4 py-3.5 text-[#FAF5F6] sm:px-5">
              <div>
                <p className="text-xs font-semibold text-[#F7EBEC]">
                  Direct Quarry Supply
                </p>
                <p className="font-display text-lg font-bold tracking-tight text-white">
                  Zero Brokers — Honest Unit Loads
                </p>
              </div>
              <span className="border border-[#F7EBEC]/45 bg-[#F7EBEC]/14 px-3 py-1 text-xs font-bold text-[#F7EBEC] tabular-nums">
                1–6+ Units
              </span>
            </div>
          </div>
        </div>

        {/* Right Editorial Copy + Hairline Architectural Pillar Grid */}
        <div className="lg:col-span-6">
          <p className="text-sm font-semibold text-[#8F3D4C]">
            About {companyName} — Est. {establishedYear}
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold leading-[1.05] tracking-tight text-[#181316] sm:text-5xl">
            Trusted Construction Material Suppliers for Builders &amp; Homeowners
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[#52444B] sm:text-base">
            Serving customers since{" "}
            <strong className="font-semibold text-[#181316]">
              {establishedYear}
            </strong>
            ,{" "}
            <strong className="font-semibold text-[#181316]">
              {companyName}
            </strong>{" "}
            is among the longest-running construction material suppliers at{" "}
            <strong className="font-semibold text-[#181316]">
              {fullAddress}
            </strong>
            . We combine clean quarry-sourced materials with our own dedicated
            tipper fleet, delivering across{" "}
            <strong className="font-semibold text-[#181316]">
              Erode, Perundurai, Bhavani, Tirupur, and Namakkal
            </strong>
            . Whether you need a single load of plastering sand for a home
            renovation or continuous daily dispatches for a commercial build, we
            deliver exact quantities on schedule.
          </p>

          <div className="about-pillars-grid mt-8 grid grid-cols-1 border-l border-t border-[#DECBD0] bg-white sm:grid-cols-2">
            {whyChooseUs.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="about-pillar border-b border-r border-[#DECBD0] p-5 transition-colors hover:bg-[#FCF6F7]"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center bg-[#181316] text-[#F7EBEC]">
                      <Icon className="h-4.5 w-4.5" strokeWidth={2} />
                    </span>
                    <h3 className="font-display text-xl font-bold text-[#181316]">
                      {item.title}
                    </h3>
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-[#52444B] sm:text-[13px]">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
