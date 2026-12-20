"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Clock,
  MessageCircle,
  Navigation,
  Scale,
  Truck,
} from "lucide-react";
import { ParallaxBackdrop3D } from "@/components/ParallaxBackdrop3D";

interface InteractiveFleetSectionProps {
  whatsappNumber: string;
  companyName: string;
}

const fleetCapacities = [
  {
    id: "mini",
    tier: "Residential & Renovation",
    title: "1 – 2 Unit Mini Tipper",
    capacity: "Up to 8 Tons",
    streetAccess: "Narrow 12ft+ Streets",
    dispatchSla: "2 – 4 Hours",
    bestFor: "P-Sand, M-Sand, Red Bricks & Renovation Cement Drops",
    description:
      "Ideal for narrow residential lanes, home extensions, plastering jobs, and quick cement/brick drops.",
  },
  {
    id: "medium",
    tier: "Standard Construction",
    title: "3 – 4 Unit Medium Tipper",
    capacity: "10 – 16 Ton Payload",
    streetAccess: "Standard 20ft+ Roads",
    dispatchSla: "Same-Day Slot",
    bestFor: "Independent House Slabs, Foundations & Multi-Load Supply",
    description:
      "Built for independent house foundations, slab concreting, and steady multi-material site supply.",
  },
  {
    id: "heavy",
    tier: "Commercial & Infrastructure",
    title: "5 – 6+ Unit Heavy Tipper",
    capacity: "20+ Ton Bulk Load",
    streetAccess: "Main & Commercial Roads",
    dispatchSla: "Scheduled Bulk Fleet",
    bestFor: "Apartments, Layouts, Road Works & Continuous Pours",
    description:
      "High-volume quarry-to-site transport for apartments, layouts, road works, and continuous daily pours.",
  },
];

const deliverySteps = [
  {
    step: "01",
    title: "Check Live Rate",
    detail:
      "View today's updated price for M-Sand, P-Sand, Gravel, Bricks, or Cement.",
  },
  {
    step: "02",
    title: "Call or WhatsApp",
    detail: "Confirm your quantity and unloading location in under 2 minutes.",
  },
  {
    step: "03",
    title: "Load & Weighbridge",
    detail:
      "Materials are loaded fresh at the yard with verified unit measurement.",
  },
  {
    step: "04",
    title: "On-Time Unloading",
    detail: "Direct tipper delivery straight to your construction site.",
  },
];

export function InteractiveFleetSection({
  whatsappNumber,
  companyName,
}: InteractiveFleetSectionProps) {
  const [selectedFleetId, setSelectedFleetId] = useState("medium");
  const [activeStep, setActiveStep] = useState("01");

  const activeFleet =
    fleetCapacities.find((f) => f.id === selectedFleetId) ?? fleetCapacities[1];

  const cleanWa = whatsappNumber.replace(/\D/g, "");
  const fleetWaUrl = `https://wa.me/${cleanWa}?text=${encodeURIComponent(
    `Hello ${companyName}, I would like to book a *${activeFleet.title}* (${activeFleet.capacity}) for site delivery.`
  )}`;

  return (
    <section
      id="fleet"
      className="relative scroll-mt-16 overflow-hidden border-y border-neutral-200 bg-white py-16 sm:py-24"
    >
      <ParallaxBackdrop3D
        src="/images/fleet-delivery.jpg"
        alt="SSM Transport fleet of white and gold tipper trucks ready for dispatch"
        overlayClassName="bg-gradient-to-b from-[#F3F4F6]/94 via-white/88 to-[#F3F4F6]/95"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#9A7209]">
              Interactive Fleet &amp; Logistics
            </p>
            <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-neutral-900 sm:text-4xl">
              Select a Tipper Size &amp; Dispatch Flow
            </h2>
            <p className="mt-2 text-sm text-neutral-700 sm:text-base">
              Click any vehicle tier below to inspect payload specs, street
              access requirements, and book the right tipper for your site.
            </p>
          </div>
        </div>

        {/* Clickable Fleet Tiers */}
        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          {fleetCapacities.map((fleet) => {
            const isSelected = fleet.id === activeFleet.id;
            return (
              <button
                key={fleet.id}
                type="button"
                onClick={() => setSelectedFleetId(fleet.id)}
                className={`flex flex-col justify-between rounded-2xl border p-6 text-left transition-all cursor-pointer backdrop-blur-md ${
                  isSelected
                    ? "border-[#D4AF37] bg-white shadow-xl shadow-[#D4AF37]/15 -translate-y-1 ring-2 ring-[#D4AF37]/25"
                    : "border-neutral-200/90 bg-white/85 shadow-sm hover:border-[#D4AF37]/60 hover:bg-white"
                }`}
              >
                <div>
                  <span
                    className={`inline-block rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-wider ${
                      isSelected
                        ? "border-[#D4AF37] bg-[#D4AF37] text-neutral-950"
                        : "border-[#D4AF37]/40 bg-[#FAF6E8] text-[#8A6300]"
                    }`}
                  >
                    {fleet.tier}
                  </span>
                  <h3 className="mt-4 font-display text-xl font-bold text-neutral-900">
                    {fleet.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                    {fleet.description}
                  </p>
                </div>
                <div className="mt-5 flex w-full items-center justify-between border-t border-neutral-100 pt-3">
                  <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#9A7209]">
                    {fleet.capacity}
                  </span>
                  <CheckCircle2
                    className={`h-4 w-4 ${
                      isSelected ? "text-[#9A7209]" : "text-emerald-600"
                    }`}
                  />
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Fleet Live Spec Panel */}
        <div className="mt-6 rounded-2xl border border-[#D4AF37]/40 bg-white/95 p-5 shadow-lg shadow-neutral-900/5 backdrop-blur-md sm:p-6">
          <div className="grid grid-cols-1 items-center gap-5 lg:grid-cols-12">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:col-span-9">
              <div>
                <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                  <Truck className="h-3.5 w-3.5 text-[#9A7209]" />
                  Selected Vehicle
                </p>
                <p className="mt-1 font-display text-sm font-bold text-neutral-900">
                  {activeFleet.title}
                </p>
              </div>
              <div>
                <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                  <Scale className="h-3.5 w-3.5 text-[#9A7209]" />
                  Max Payload
                </p>
                <p className="mt-1 font-display text-sm font-bold text-neutral-900">
                  {activeFleet.capacity}
                </p>
              </div>
              <div>
                <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                  <Navigation className="h-3.5 w-3.5 text-[#9A7209]" />
                  Road Access
                </p>
                <p className="mt-1 font-display text-sm font-bold text-neutral-900">
                  {activeFleet.streetAccess}
                </p>
              </div>
              <div>
                <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                  <Clock className="h-3.5 w-3.5 text-[#9A7209]" />
                  Dispatch SLA
                </p>
                <p className="mt-1 font-display text-sm font-bold text-[#9A7209]">
                  {activeFleet.dispatchSla}
                </p>
              </div>
            </div>

            <div className="lg:col-span-3 lg:text-right">
              <a
                href={fleetWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#D4AF37] px-5 py-3 text-sm font-bold text-neutral-950 shadow-md shadow-[#D4AF37]/25 transition hover:bg-[#C59B27]"
              >
                <MessageCircle className="h-4 w-4" strokeWidth={2.2} />
                Book This Tipper
              </a>
            </div>
          </div>
        </div>

        {/* Interactive 4-Step Delivery Process */}
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {deliverySteps.map((s) => {
            const active = activeStep === s.step;
            return (
              <button
                key={s.step}
                type="button"
                onClick={() => setActiveStep(s.step)}
                className={`rounded-2xl border p-5 text-left transition-all cursor-pointer backdrop-blur-md ${
                  active
                    ? "border-[#D4AF37] bg-white shadow-md shadow-[#D4AF37]/15 -translate-y-0.5"
                    : "border-neutral-200 bg-white/90 shadow-sm hover:border-[#D4AF37]/50"
                }`}
              >
                <span
                  className={`font-display text-2xl font-extrabold ${
                    active ? "text-[#9A7209]" : "text-[#D4AF37]"
                  }`}
                >
                  {s.step}
                </span>
                <h4 className="mt-2 font-display text-base font-bold text-neutral-900">
                  {s.title}
                </h4>
                <p className="mt-1 text-xs leading-relaxed text-neutral-600">
                  {s.detail}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
