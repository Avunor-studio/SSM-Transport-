import type { ReactNode } from "react";
import Link from "next/link";
import { ExternalLink, MapPin, MessageCircle, Phone } from "lucide-react";
import { getBusinessContact } from "@/lib/businessInfo";
import { DELIVERY_PAGES, MATERIAL_PAGES } from "@/lib/publicCatalog";
import { SsmLogo } from "@/components/SsmLogo";

export function PublicPageShell({ children }: { children: ReactNode }) {
  const {
    companyName,
    phone,
    fullAddress,
    googleMapsUrl,
    establishedYear,
    telHref,
    createWaUrl,
  } = getBusinessContact();
  const waUrl = createWaUrl(
    `Hello ${companyName}, I would like today's rate and a delivery slot.`
  );

  return (
    <div className="surface-blush-merge min-h-screen text-[#181316]">
      <header className="sticky top-0 z-40 border-b border-[#332831] bg-[#131115]/95 backdrop-blur-md">
        <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-2 px-3 sm:h-[74px] sm:gap-3 sm:px-6 lg:px-8">
          <Link href="/" className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <SsmLogo size="sm" variant="dark" className="sm:h-12 sm:w-12" />
            <span className="whitespace-nowrap font-display text-xl font-bold tracking-tight text-[#FAF5F6] sm:text-[26px]">
              {companyName}
            </span>
          </Link>
          <nav className="flex items-center gap-2 text-sm font-semibold">
            <Link
              href="/#quote"
              className="hidden px-3 py-2 text-[#D5C6CD] transition hover:text-[#F7EBEC] sm:inline"
            >
              Quick Quote
            </Link>
            <a
              href={telHref}
              className="inline-flex items-center gap-1.5 rounded-sm border border-[#3E313B] bg-[#1F191E] px-3 py-2 text-[#FAF5F6] transition hover:border-[#F7EBEC] hover:text-[#F7EBEC]"
            >
              <Phone className="h-4 w-4 text-[#F7EBEC]" />
              <span className="hidden sm:inline">Call</span>
            </a>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-blush-merge inline-flex items-center gap-1.5 rounded-sm px-3.5 py-2 font-bold transition"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp
            </a>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
        {children}
      </main>

      <footer className="stage-plum-merge border-t border-[#362A33] text-[#FAF5F6]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-12 sm:px-6 md:grid-cols-3 lg:px-8">
          <div>
            <p className="font-display text-2xl font-bold">{companyName}</p>
            <p className="mt-2 text-sm leading-relaxed text-[#DDD0D5]">
              Construction material supplier since {establishedYear}. Yard at{" "}
              {fullAddress}. Dispatch {phone}, 6:00 AM to 8:00 PM every day.
            </p>
            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[#F7EBEC] hover:underline"
            >
              <MapPin className="h-4 w-4 shrink-0" />
              <span>View Yard on Google Maps</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0" />
            </a>
          </div>
          <div>
            <h2 className="text-xs font-semibold text-[#F7EBEC]">Materials</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {MATERIAL_PAGES.map((page) => (
                <li key={page.slug}>
                  <Link
                    href={`/materials/${page.slug}`}
                    className="font-medium text-[#DFCFD5] transition hover:text-[#F7EBEC]"
                  >
                    {page.navLabel}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-xs font-semibold text-[#F7EBEC]">Delivery</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {DELIVERY_PAGES.map((page) => (
                <li key={page.slug}>
                  <Link
                    href={`/delivery/${page.slug}`}
                    className="font-medium text-[#DFCFD5] transition hover:text-[#F7EBEC]"
                  >
                    {page.city}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/#quote"
                  className="font-medium text-[#DFCFD5] transition hover:text-[#F7EBEC]"
                >
                  Quick Quote
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
}
