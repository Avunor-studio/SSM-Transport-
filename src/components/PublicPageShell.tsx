import type { ReactNode } from "react";
import { ExternalLink, MapPin, MessageCircle, Phone } from "lucide-react";
import { getBusinessContact } from "@/lib/businessInfo";
import { DELIVERY_PAGES, MATERIAL_PAGES } from "@/lib/publicCatalog";
import { SsmLogo } from "@/components/SsmLogo";

export function PublicPageShell({ children }: { children: ReactNode }) {
  const {
    companyName,
    phone,
    stockAddress,
    googleMapsUrl,
    establishedYear,
    telHref,
    createWaUrl,
  } = getBusinessContact();
  const waUrl = createWaUrl(
    `Hello ${companyName}, I would like today's rate and a delivery slot.`
  );

  return (
    <div className="min-h-screen bg-[#E3D5CA] text-[#2B211B]">
      <header className="border-b border-[#D6C7BC] bg-white/95">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <a href="/" className="flex min-w-0 items-center gap-2 sm:gap-3">
            <SsmLogo size="md" className="shrink-0" />
            <span className="truncate font-display text-lg font-extrabold tracking-tight sm:text-xl">
              {companyName}
            </span>
          </a>
          <nav className="flex items-center gap-2 text-sm font-semibold">
            <a
              href="/#quote"
              className="hidden rounded-lg px-3 py-2 text-[#5C4D43] hover:text-[#774936] sm:inline"
            >
              Quick Quote
            </a>
            <a
              href={telHref}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D6C7BC] bg-[#F7F2EE] px-3 py-2 text-[#2B211B] hover:border-[#774936]"
            >
              <Phone className="h-4 w-4 text-[#774936]" />
              <span className="hidden sm:inline">Call</span>
            </a>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#774936] px-3 py-2 text-white hover:bg-[#613A2A]"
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
      <footer className="border-t border-[#D6C7BC] bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-10 sm:px-6 md:grid-cols-3 lg:px-8">
          <div>
            <p className="font-display text-lg font-extrabold">{companyName}</p>
            <p className="mt-2 text-sm text-[#5C4D43]">
              Supplying construction materials since {establishedYear}. Yard at{" "}
              {stockAddress}. Dispatch {phone}, 6:00 AM to 8:00 PM every day.
            </p>
            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[#774936] hover:text-[#613A2A] hover:underline"
            >
              <MapPin className="h-4 w-4 shrink-0" />
              <span>View Yard on Google Maps</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0" />
            </a>
          </div>
          <div>
            <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#6E5D52]">
              Materials
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              {MATERIAL_PAGES.map((page) => (
                <li key={page.slug}>
                  <a
                    href={`/materials/${page.slug}`}
                    className="font-medium hover:text-[#774936]"
                  >
                    {page.navLabel}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#6E5D52]">
              Delivery
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              {DELIVERY_PAGES.map((page) => (
                <li key={page.slug}>
                  <a
                    href={`/delivery/${page.slug}`}
                    className="font-medium hover:text-[#774936]"
                  >
                    {page.city}
                  </a>
                </li>
              ))}
              <li>
                <a href="/#quote" className="font-medium hover:text-[#774936]">
                  Quick Quote
                </a>
              </li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
}
