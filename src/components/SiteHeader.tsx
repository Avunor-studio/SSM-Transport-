"use client";

import { useEffect, useState } from "react";
import {
  Clock,
  ExternalLink,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  X,
} from "lucide-react";
import { SsmLogo } from "@/components/SsmLogo";

interface SiteHeaderProps {
  companyName: string;
  phone: string;
  telHref: string;
  defaultWaUrl: string;
  stockAddress: string;
  googleMapsUrl: string;
  formattedUpdated: string;
}

const navLinks = [
  { href: "#home", label: "Home" },
  { href: "#about", label: "About Us" },
  { href: "#materials", label: "Products & Rates" },
  { href: "#faq", label: "FAQ" },
  { href: "#quote", label: "Quick Quote" },
];

export function SiteHeader({
  companyName,
  phone,
  telHref,
  defaultWaUrl,
  stockAddress,
  googleMapsUrl,
  formattedUpdated,
}: SiteHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [mobileOpen]);

  return (
    <>
      {/* Top Dispatch Strip (compact on phones, full on tablet/desktop) */}
      <div className="border-b border-[#242C36] bg-[#0D1014] text-[11px] text-[#B8C1CC] sm:text-xs">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-3 py-1.5 sm:px-6 sm:py-2 lg:px-8">
          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 sm:gap-x-5">
            <a
              href={telHref}
              className="inline-flex items-center gap-1.5 font-semibold text-[#F5F5F2] tabular-nums transition hover:text-[#E89B1E]"
            >
              <Phone className="h-3 w-3 text-[#E89B1E] sm:h-3.5 sm:w-3.5" />
              {phone}
            </a>
            <span className="hidden items-center gap-1.5 text-[#B8C1CC] sm:inline-flex">
              <Clock className="h-3.5 w-3.5 text-[#E89B1E]" />
              Mon – Sun: 6:00 AM – 8:00 PM
            </span>
            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[#D5DCE4] transition hover:text-[#E89B1E]"
            >
              <MapPin className="h-3 w-3 shrink-0 text-[#E89B1E] sm:h-3.5 sm:w-3.5" />
              <span className="truncate max-w-[180px] sm:max-w-none">
                Stock Yard: {stockAddress}
              </span>
              <ExternalLink className="h-2.5 w-2.5 shrink-0 text-[#E89B1E] sm:h-3 sm:w-3" />
            </a>
          </div>
          <div className="hidden items-center gap-2 text-[#D5DCE4] md:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-[#E89B1E]" />
            <span>
              Direct Quarry-to-Site Delivery — Rates Updated {formattedUpdated}
            </span>
          </div>
        </div>
      </div>

      {/* Sticky Architectural Navbar — fits cleanly on all phones down to 320px */}
      <header className="sticky top-0 z-50 border-b border-[#262F3A] bg-[#12161B]/95 backdrop-blur-md">
        <div className="mx-auto flex h-[62px] max-w-7xl items-center justify-between gap-1.5 px-2.5 min-[375px]:gap-2 min-[375px]:px-3 sm:h-[74px] sm:gap-3 sm:px-6 lg:px-8">
          <a
            href="#home"
            className="flex shrink-0 items-center gap-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E89B1E] min-[375px]:gap-2 sm:gap-2.5"
          >
            <SsmLogo
              size="sm"
              variant="dark"
              className="!h-8 !w-8 min-[375px]:!h-10 min-[375px]:!w-10 sm:!h-12 sm:!w-12"
            />
            <span className="whitespace-nowrap font-display text-[17px] font-bold tracking-tight text-[#F5F5F2] min-[375px]:text-xl sm:text-[26px]">
              {companyName}
            </span>
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-5 text-[15px] font-medium text-[#C6CDD6] lg:flex lg:gap-7"
          >
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="whitespace-nowrap py-1 transition hover:text-[#E89B1E]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-1 min-[375px]:gap-1.5 sm:gap-2">
            <a
              href={telHref}
              aria-label={`Call ${phone}`}
              className="inline-flex h-9 w-9 items-center justify-center gap-1.5 rounded-sm border border-[#323D4B] bg-[#1C222A] text-xs font-semibold text-[#F5F5F2] transition hover:border-[#E89B1E] hover:text-[#E89B1E] sm:w-auto sm:px-3.5 sm:text-sm"
            >
              <Phone className="h-3.5 w-3.5 text-[#E89B1E] sm:h-4 sm:w-4" />
              <span className="hidden sm:inline">Call Now</span>
            </a>
            <a
              href={defaultWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center justify-center gap-1 rounded-sm bg-[#E89B1E] px-2 text-[11px] font-bold text-[#12161B] transition hover:bg-[#F4AE33] min-[375px]:gap-1.5 min-[375px]:px-2.5 min-[375px]:text-xs sm:px-4 sm:text-sm"
            >
              <MessageCircle
                className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4"
                strokeWidth={2.3}
              />
              <span>WhatsApp</span>
            </a>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={
                mobileOpen ? "Close navigation menu" : "Open navigation menu"
              }
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-[#323D4B] bg-[#1C222A] text-[#F5F5F2] transition hover:border-[#E89B1E] hover:text-[#E89B1E] lg:hidden cursor-pointer"
            >
              {mobileOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Tablet & Mobile Dropdown Drawer */}
        {mobileOpen && (
          <div className="border-t border-[#262F3A] bg-[#12161B] px-4 py-3 shadow-2xl lg:hidden">
            <nav
              aria-label="Mobile navigation"
              className="flex flex-col divide-y divide-[#232B35]"
            >
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="py-3 text-base font-medium text-[#F5F5F2] transition hover:text-[#E89B1E]"
                >
                  {link.label}
                </a>
              ))}
            </nav>
            <p className="mt-2 border-t border-[#232B35] pt-2.5 text-xs text-[#A8B2BF]">
              Mon – Sun: 6:00 AM – 8:00 PM • Rates Updated {formattedUpdated}
            </p>
          </div>
        )}
      </header>
    </>
  );
}
