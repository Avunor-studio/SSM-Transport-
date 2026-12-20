import Link from "next/link";
import {
  ChevronRight,
  Clock,
  Lock,
  MessageCircle,
  PackageCheck,
  Phone,
  Scale,
  Truck,
  Zap,
} from "lucide-react";
import { getMaterials } from "@/lib/materials";
import { InteractiveMaterialsSection } from "@/components/InteractiveMaterialsSection";
import { MotionGallery3D } from "@/components/MotionGallery3D";
import { ParallaxBackdrop3D } from "@/components/ParallaxBackdrop3D";
import { QuoteForm } from "@/components/QuoteForm";

export const instant = false;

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
      "Double-washed sand, clean 20mm/40mm aggregates, first-class bricks, and fresh 53-grade cement.",
  },
];

export default async function HomePage() {
  const materials = await getMaterials();

  const companyName =
    process.env.NEXT_PUBLIC_COMPANY_NAME?.trim() || "SSM Transport";
  const phone = process.env.NEXT_PUBLIC_PHONE?.trim() || "+919842313766";
  const whatsappNumber =
    process.env.NEXT_PUBLIC_WHATSAPP?.trim() || "9842313766";

  const cleanWa = whatsappNumber.replace(/\D/g, "");
  const telHref = `tel:${phone.replace(/[^\d+]/g, "")}`;
  const defaultWaUrl = `https://wa.me/${cleanWa}?text=${encodeURIComponent(
    `Hello ${companyName}, I would like to inquire about today's construction material prices and delivery.`
  )}`;

  const latestUpdated = materials.reduce((latest, m) => {
    const t = Date.parse(m.updatedAt);
    return Number.isFinite(t) && t > latest ? t : latest;
  }, 0);

  const formattedUpdated = latestUpdated
    ? new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(new Date(latestUpdated))
    : "Today";

  return (
    <div id="home" className="min-h-screen bg-[#E3D5CA] text-[#2B211B]">
      {/* Top Utility Bar */}
      <div className="border-b border-[#D6C7BC] bg-[#EDE2D9] text-xs text-[#4A3B32]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-4">
            <a
              href={telHref}
              className="inline-flex items-center gap-1.5 font-semibold text-[#2B211B] transition hover:text-[#8E5D43]"
            >
              <Phone className="h-3.5 w-3.5 text-[#8E5D43]" />
              {phone}
            </a>
            <span className="hidden items-center gap-1.5 text-[#5C4D43] sm:inline-flex">
              <Clock className="h-3.5 w-3.5 text-[#8E5D43]" />
              Mon – Sun: 6:00 AM – 8:00 PM
            </span>
          </div>
          <div className="flex items-center gap-2 font-medium text-[#7A4B33]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#CB997E]" />
            Direct Quarry-to-Site Delivery • Rates Updated {formattedUpdated}
          </div>
        </div>
      </div>

      {/* Sticky Navbar */}
      <header className="sticky top-0 z-50 border-b border-[#D6C7BC] bg-white/95 shadow-xs backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <a href="#home" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#CB997E] text-[#2B211B] shadow-sm shadow-[#CB997E]/30">
              <Truck className="h-5 w-5" strokeWidth={2.3} />
            </span>
            <span className="font-display text-lg font-extrabold tracking-tight text-[#2B211B]">
              {companyName}
            </span>
          </a>

          <nav className="hidden items-center gap-7 text-sm font-medium text-[#5C4D43] md:flex">
            <a href="#home" className="transition hover:text-[#8E5D43]">
              Home
            </a>
            <a href="#about" className="transition hover:text-[#8E5D43]">
              About Us
            </a>
            <a href="#materials" className="transition hover:text-[#8E5D43]">
              Products &amp; Rates
            </a>
            <a href="#quote" className="transition hover:text-[#8E5D43]">
              Quick Quote
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <a
              href={telHref}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D6C7BC] bg-[#F7F2EE] px-3 py-2 text-xs font-semibold text-[#2B211B] transition hover:border-[#CB997E] hover:bg-[#E3D5CA] sm:text-sm"
            >
              <Phone className="h-3.5 w-3.5 text-[#8E5D43] sm:h-4 sm:w-4" />
              <span className="hidden sm:inline">Call Now</span>
            </a>
            <a
              href={defaultWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#CB997E] px-3.5 py-2 text-xs font-bold text-[#2B211B] shadow-sm shadow-[#CB997E]/30 transition hover:bg-[#B88469] sm:text-sm"
            >
              <MessageCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={2.3} />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </header>

      <main>
        {/* 1. Full-Width 3D-Animated Real-Image Hero */}
        <section className="relative overflow-hidden border-b border-[#D6C7BC] bg-white">
          <ParallaxBackdrop3D
            src="/images/hero-transport.jpg"
            alt="Heavy-duty tipper truck transporting sand and gravel"
            overlayClassName="bg-gradient-to-r from-[#E3D5CA]/95 via-[#F7F2EE]/82 to-white/25"
          />

          <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-24">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#CB997E]/60 bg-[#F5EBE2]/95 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#7A4B33] shadow-xs backdrop-blur-sm">
                <span className="h-2 w-2 rounded-full bg-[#CB997E]" />
                Direct Quarry &amp; Yard Supply • {formattedUpdated}
              </div>

              <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-[#2B211B] sm:text-5xl lg:text-6xl">
                Reliable Tipper Transport &amp;{" "}
                <span className="text-[#9A664C]">Building Materials</span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#4A3B32] sm:text-lg">
                Bulk and retail site delivery for{" "}
                <strong className="font-semibold text-[#2B211B]">
                  M-Sand, P-Sand, Gravel, Bricks &amp; Cement
                </strong>
                . Transparent daily rates, accurate unit measurement, and
                same-day tipper dispatch.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <a
                  href={defaultWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#CB997E] px-6 py-3.5 text-sm font-bold text-[#2B211B] shadow-lg shadow-[#CB997E]/30 transition hover:bg-[#B88469]"
                >
                  <MessageCircle className="h-4 w-4" strokeWidth={2.3} />
                  Order on WhatsApp
                </a>
                <a
                  href={telHref}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#D6C7BC] bg-white/95 px-6 py-3.5 text-sm font-semibold text-[#2B211B] shadow-sm backdrop-blur-sm transition hover:border-[#CB997E] hover:bg-[#F7F2EE]"
                >
                  <Phone className="h-4 w-4 text-[#8E5D43]" />
                  Call {phone}
                </a>
              </div>

              <a
                href="#materials"
                className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-[#8E5D43] transition hover:text-[#6E442E]"
              >
                Explore all material rates &amp; specs
                <ChevronRight className="h-4 w-4" />
              </a>

              {/* Quick Trust Strip */}
              <div className="mt-9 grid grid-cols-3 gap-4 rounded-2xl border border-[#D6C7BC]/90 bg-white/90 p-4 shadow-sm backdrop-blur-sm">
                <div>
                  <p className="font-display text-xl font-extrabold text-[#2B211B] sm:text-2xl">
                    500+ T
                  </p>
                  <p className="text-xs text-[#5C4D43]">Daily Capacity</p>
                </div>
                <div className="border-x border-[#E3D5CA] px-3">
                  <p className="font-display text-xl font-extrabold text-[#9A664C] sm:text-2xl">
                    Same Day
                  </p>
                  <p className="text-xs text-[#5C4D43]">Site Dispatch</p>
                </div>
                <div className="pl-1">
                  <p className="font-display text-xl font-extrabold text-[#2B211B] sm:text-2xl">
                    100%
                  </p>
                  <p className="text-xs text-[#5C4D43]">Verified Weight</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. 3D Animated Motion Real-Image Showcase */}
        <MotionGallery3D />

        {/* 3. About SSM Transport (2-Column Real-Image Frame) */}
        <section
          id="about"
          className="scroll-mt-16 border-b border-[#D6C7BC] bg-white py-16 sm:py-24"
        >
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="relative lg:col-span-6">
              <div className="group relative overflow-hidden rounded-3xl border border-[#D6C7BC] bg-[#E3D5CA] p-2 shadow-xl shadow-[#2B211B]/5">
                <div className="overflow-hidden rounded-2xl">
                  <img
                    src="/images/about-aggregates.jpg"
                    alt="M-Sand, P-Sand, Gravel, Bricks, and Cement stocked at SSM Transport yard"
                    className="h-[340px] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 sm:h-[420px]"
                  />
                </div>
                <div className="absolute bottom-6 left-6 right-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E3D5CA] bg-white/95 px-5 py-4 shadow-lg backdrop-blur-md">
                  <div>
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#8E5D43]">
                      Direct Quarry Supply
                    </p>
                    <p className="font-display text-base font-bold text-[#2B211B]">
                      Zero Brokers • Honest Unit Loads
                    </p>
                  </div>
                  <span className="rounded-full border border-[#CB997E]/50 bg-[#F5EBE2] px-3 py-1 text-xs font-bold text-[#7A4B33]">
                    1–6+ Units
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#8E5D43]">
                About {companyName}
              </p>
              <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[#2B211B] sm:text-4xl">
                Built for Builders, Contractors &amp; Homeowners
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#5C4D43] sm:text-base">
                <strong className="font-semibold text-[#2B211B]">
                  {companyName}
                </strong>{" "}
                combines clean quarry-sourced materials with our own dedicated
                tipper fleet. Whether you need a single load of plastering sand
                for a home renovation or continuous daily dispatches for a
                commercial build, we deliver exact quantities on schedule.
              </p>

              <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {whyChooseUs.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="rounded-2xl border border-[#E3D5CA] bg-[#F7F2EE] p-4 transition hover:-translate-y-0.5 hover:border-[#CB997E] hover:bg-white hover:shadow-md"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#CB997E]/50 bg-[#F5EBE2] text-[#8E5D43]">
                          <Icon className="h-4.5 w-4.5" strokeWidth={2} />
                        </span>
                        <h3 className="font-display text-base font-bold text-[#2B211B]">
                          {item.title}
                        </h3>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-[#5C4D43]">
                        {item.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 4. Interactive Material Price Grid with Category Filter & Qty Steppers */}
        <InteractiveMaterialsSection
          materials={materials}
          whatsappNumber={whatsappNumber}
          formattedUpdated={formattedUpdated}
        />

        {/* 5. Quick Quote & Dispatch Contact */}
        <section id="quote" className="scroll-mt-16 border-t border-[#D6C7BC] bg-[#EDE2D9] py-16 sm:py-24">
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="flex flex-col justify-center lg:col-span-5">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#8E5D43]">
                Instant Estimate
              </p>
              <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[#2B211B] sm:text-4xl">
                Request a Quick Quote
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#5C4D43] sm:text-base">
                Calculate your estimated load cost in seconds using our live
                yard rates, then send your order straight to our dispatch desk
                on WhatsApp for immediate scheduling.
              </p>

              <div className="mt-8 space-y-4">
                <div className="flex items-start gap-3.5 rounded-xl border border-[#D6C7BC] bg-white p-4 shadow-xs">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#8E5D43]" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#6E5D52]">
                      Direct Dispatch Phone
                    </p>
                    <a
                      href={telHref}
                      className="mt-0.5 inline-block font-display text-lg font-bold text-[#2B211B] transition hover:text-[#8E5D43]"
                    >
                      {phone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 rounded-xl border border-[#D6C7BC] bg-white p-4 shadow-xs">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#8E5D43]" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#6E5D52]">
                      Dispatch Hours
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-[#2B211B]">
                      Mon – Sun • 6:00 AM – 8:00 PM
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <QuoteForm
                materials={materials}
                phone={phone}
                whatsappNumber={whatsappNumber}
                companyName={companyName}
              />
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#D6C7BC] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#CB997E] text-[#2B211B]">
                  <Truck className="h-4 w-4" strokeWidth={2.4} />
                </span>
                <span className="font-display text-lg font-extrabold text-[#2B211B]">
                  {companyName}
                </span>
              </div>
              <p className="mt-3 max-w-xs text-sm text-[#5C4D43]">
                Heavy-duty tipper transport &amp; daily supply of M-Sand,
                P-Sand, Gravel, Bricks, and Cement.
              </p>
            </div>

            <div>
              <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#6E5D52]">
                Contact Dispatch
              </h4>
              <div className="mt-3 flex flex-col gap-2 text-sm">
                <a
                  href={telHref}
                  className="inline-flex items-center gap-2 font-medium text-[#2B211B] transition hover:text-[#8E5D43]"
                >
                  <Phone className="h-4 w-4 text-[#8E5D43]" />
                  {phone}
                </a>
                <a
                  href={defaultWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 font-medium text-[#2B211B] transition hover:text-[#8E5D43]"
                >
                  <MessageCircle className="h-4 w-4 text-[#8E5D43]" />
                  Chat on WhatsApp
                </a>
              </div>
            </div>

            <div>
              <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#6E5D52]">
                Service Hours
              </h4>
              <p className="mt-3 text-sm text-[#2B211B]">
                Monday – Sunday: 6:00 AM – 8:00 PM
              </p>
              <p className="mt-1 text-xs text-[#6E5D52]">
                Advance bookings accepted for early-morning concrete pours.
              </p>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-[#E3D5CA] pt-6 text-xs text-[#6E5D52] sm:flex-row">
            <p>
              © {new Date().getFullYear()} {companyName}. All rights reserved.
            </p>
            <Link
              href="/owner"
              className="inline-flex items-center gap-1.5 text-[#6E5D52] transition hover:text-[#8E5D43]"
            >
              <Lock className="h-3.5 w-3.5" />
              Owner Login
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
