"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { FAQ_ITEMS } from "@/lib/faq";

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(
    FAQ_ITEMS[0]?.id ?? null
  );

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      id="faq"
      className="scroll-mt-16 bg-white py-16 text-[#181316] sm:py-24"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="border-b border-[#DECBD0] pb-6">
          <p className="text-sm font-semibold text-[#8F3D4C]">
            Answers &amp; Guidance
          </p>
          <h2 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#181316] sm:text-5xl">
            Frequently Asked Questions
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#52444B] sm:text-base">
            Quick answers on M-Sand vs P-Sand, live unit pricing, tipper truck
            capacities, weighbridge verification, and ordering.
          </p>
        </div>

        <div className="mt-8 divide-y divide-[#DECBD0] border-y border-[#DECBD0]">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            const buttonId = `faq-button-${item.id}`;
            const panelId = `faq-panel-${item.id}`;

            return (
              <div
                key={item.id}
                className={`transition-colors ${
                  isOpen ? "bg-[#FCF6F7]" : "bg-white hover:bg-[#F7EBEC]/60"
                }`}
              >
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleItem(item.id)}
                    className="flex w-full items-center justify-between gap-4 px-4 py-5 text-left sm:px-5 cursor-pointer"
                  >
                    <span className="font-display text-xl font-bold text-[#181316] sm:text-2xl">
                      {item.question}
                    </span>
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center border transition-colors duration-200 ${
                        isOpen
                          ? "border-[#181316] bg-[#181316] text-[#F7EBEC]"
                          : "border-[#DECBD0] bg-white text-[#181316]"
                      }`}
                    >
                      <ChevronDown
                        className={`h-4 w-4 transition-transform duration-300 ${
                          isOpen ? "rotate-180" : "rotate-0"
                        }`}
                      />
                    </span>
                  </button>
                </h3>

                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                    isOpen
                      ? "grid-rows-[1fr] opacity-100"
                      : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="px-4 pb-5 pr-12 text-sm leading-relaxed text-[#52444B] sm:px-5 sm:pb-6 sm:text-base">
                      {item.answer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
