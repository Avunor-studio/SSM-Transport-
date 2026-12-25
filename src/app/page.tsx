import {
  ChevronRight,
  Clock,
  ExternalLink,
  MapPin,
  MessageCircle,
  PackageCheck,
  Phone,
  Scale,
  Truck,
  Zap,
} from "lucide-react";
import { getBusinessContact } from "@/lib/businessInfo";
import { FAQ_ITEMS } from "@/lib/faq";
import { getCategories } from "@/lib/categories";
import { getMaterials } from "@/lib/materials";
import { absoluteUrl, materialPagePath } from "@/lib/publicCatalog";
import { siteUrl } from "@/lib/siteUrl";
import { FaqSection } from "@/components/FaqSection";
import { InteractiveMaterialsSection } from "@/components/InteractiveMaterialsSection";
import { MotionGallery3D } from "@/components/MotionGallery3D";
import { ParallaxBackdrop3D } from "@/components/ParallaxBackdrop3D";
import { QuoteForm } from "@/components/QuoteForm";
import { SsmLogo } from "@/components/SsmLogo";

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
      "Double-washed sand, clean 1/2 Jelly, 3/4 Jelly & Chips aggregates, first-class bricks, and UltraTech, Ramco & Priya cement.",
  },
];

export default async function HomePage() {
  const [materials, categories] = await Promise.all([
    getMaterials(),
    getCategories(),
  ]);

  const {
    companyName,
    alternateName,
    phone,
    whatsappNumber,
    stockAddress,
    fullAddress,
    googleMapsUrl,
    googleMapsEmbedUrl,
    establishedYear,
    telHref,
    waUrl: defaultWaUrl,
  } = getBusinessContact();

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

  const productItems = materials.flatMap((material) => {
    if (material.variants && material.variants.length > 0) {
      return material.variants.map((variant) => {
        const name = variant.name
          .toLowerCase()
          .includes(material.name.toLowerCase())
          ? variant.name
          : `${material.name} - ${variant.name}`;
        return {
          name,
          description: variant.subtitle,
          price: variant.price,
          unit: variant.unit,
          url: absoluteUrl(materialPagePath(material.id) ?? "/#materials"),
        };
      });
    }
    return [
      {
        name: material.name,
        description: material.subtitle,
        price: material.price,
        unit: material.unit,
        url: absoluteUrl(materialPagePath(material.id) ?? "/#materials"),
      },
    ];
  });

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["LocalBusiness", "Store"],
        "@id": `${siteUrl}/#business`,
        name: companyName,
        alternateName,
        url: `${siteUrl}/`,
        telephone: phone,
        foundingDate: String(establishedYear),
        hasMap: googleMapsUrl,
        sameAs: [googleMapsUrl],
        logo: {
          "@type": "ImageObject",
          url: `${siteUrl}/images/ssm-logo.jpg`,
          width: 1024,
          height: 1024,
        },
        image: `${siteUrl}/images/hero-transport.jpg`,
        address: {
          "@type": "PostalAddress",
          streetAddress: "NGGO Nagar, Maruthi Nagar, Moolapalayam",
          addressLocality: "Erode",
          addressRegion: "Tamil Nadu",
          postalCode: "638002",
          addressCountry: "IN",
        },
        areaServed: [
          { "@type": "City", name: "Erode" },
          { "@type": "City", name: "Perundurai" },
          { "@type": "City", name: "Bhavani" },
          { "@type": "City", name: "Gobichettipalayam" },
          { "@type": "City", name: "Chithode" },
          { "@type": "City", name: "Modakurichi" },
          { "@type": "City", name: "Tirupur" },
          { "@type": "City", name: "Namakkal" },
        ],
        knowsAbout: [
          "Construction Materials",
          "M-Sand",
          "P-Sand",
          "Gravel and Blue Metal",
          "Red Clay and Fly Ash Bricks",
          "Cement",
          "Tipper Lorry Transport",
        ],
        description:
          `Established in ${establishedYear}, ${companyName} (${alternateName}) is one of the trusted construction material suppliers in Erode — offering tipper transport and daily bulk supply for M-Sand, P-Sand, Gravel (1/2 Jelly, 3/4 Jelly & Chips), Red Clay & Fly Ash Bricks, and UltraTech, Ramco & Priya Cement in and around Erode, Tirupur, and Namakkal.`,
        openingHoursSpecification: {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: [
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday",
            "Sunday",
          ],
          opens: "06:00",
          closes: "20:00",
        },
        priceRange: "INR 2500-30000",
      },
      {
        "@type": "ItemList",
        "@id": `${siteUrl}/#materials`,
        name: `${companyName} Construction Materials & Daily Rates`,
        numberOfItems: productItems.length,
        itemListElement: productItems.map((product, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "Product",
            name: product.name,
            description: product.description,
            offers: {
              "@type": "Offer",
              priceCurrency: "INR",
              price: product.price,
              availability: "https://schema.org/InStock",
              url: product.url,
              priceSpecification: {
                "@type": "UnitPriceSpecification",
                priceCurrency: "INR",
                price: product.price,
                unitText: product.unit,
              },
            },
          },
        })),
      },
      {
        "@type": "FAQPage",
        "@id": `${siteUrl}/#faq`,
        mainEntity: FAQ_ITEMS.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      },
    ],
  };

  return (
    <div
      id="home"
      className="min-h-screen overflow-x-clip bg-[#E3D5CA] text-[#2B211B]"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      {/* Top Utility Bar */}
      <div className="border-b border-[#D6C7BC] bg-[#EDE2D9] text-xs text-[#4A3B32]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-3 py-2 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-4">
            <a
              href={telHref}
              className="inline-flex items-center gap-1.5 font-semibold text-[#2B211B] transition hover:text-[#774936]"
            >
              <Phone className="h-3.5 w-3.5 text-[#774936]" />
              {phone}
            </a>
            <span className="hidden items-center gap-1.5 text-[#5C4D43] sm:inline-flex">
              <Clock className="h-3.5 w-3.5 text-[#774936]" />
              Mon – Sun: 6:00 AM – 8:00 PM
            </span>
            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[#5C4D43] transition hover:text-[#774936]"
            >
              <MapPin className="h-3.5 w-3.5 text-[#774936]" />
              <span>Stock Yard: {stockAddress}</span>
              <ExternalLink className="h-3 w-3 text-[#774936]" />
            </a>
          </div>
          <div className="flex items-center gap-2 font-medium text-[#774936]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#774936]" />
            Direct Quarry-to-Site Delivery • Rates Updated {formattedUpdated}
          </div>
        </div>
      </div>

      {/* Sticky Navbar */}
      <header className="sticky top-0 z-50 border-b border-[#D6C7BC] bg-white/95 shadow-xs backdrop-blur-md">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6 lg:px-8">
          <a href="#home" className="flex min-w-0 items-center gap-2 sm:gap-3">
            <SsmLogo
              size="md"
              className="shrink-0 shadow-sm shadow-[#774936]/20"
            />
            <span className="truncate font-display text-lg font-extrabold tracking-tight text-[#2B211B] sm:text-xl">
              {companyName}
            </span>
          </a>

          <nav className="hidden items-center gap-7 text-sm font-medium text-[#5C4D43] md:flex">
            <a href="#home" className="transition hover:text-[#774936]">
              Home
            </a>
            <a href="#about" className="transition hover:text-[#774936]">
              About Us
            </a>
            <a href="#materials" className="transition hover:text-[#774936]">
              Products &amp; Rates
            </a>
            <a href="#faq" className="transition hover:text-[#774936]">
              FAQ
            </a>
            <a href="#quote" className="transition hover:text-[#774936]">
              Quick Quote
            </a>
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <a
              href={telHref}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D6C7BC] bg-[#F7F2EE] px-2.5 py-2 text-xs font-semibold text-[#2B211B] transition hover:border-[#774936] hover:bg-[#E3D5CA] sm:px-3 sm:text-sm"
            >
              <Phone className="h-3.5 w-3.5 text-[#774936] sm:h-4 sm:w-4" />
              <span className="hidden sm:inline">Call Now</span>
            </a>
            <a
              href={defaultWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#774936] px-3 py-2 text-xs font-bold text-white shadow-sm shadow-[#774936]/25 transition hover:bg-[#613A2A] sm:px-3.5 sm:text-sm"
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

          <div className="relative mx-auto max-w-7xl px-3 py-12 sm:px-6 sm:py-14 lg:px-8 lg:py-24">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#774936]/35 bg-[#EFE5DD]/95 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#774936] shadow-xs backdrop-blur-sm">
                <span className="h-2 w-2 rounded-full bg-[#774936]" />
                Direct Quarry &amp; Yard Supply • {formattedUpdated}
              </div>

              <h1 className="mt-5 font-display text-3xl font-extrabold leading-[1.1] tracking-tight text-[#2B211B] sm:text-5xl lg:text-6xl">
                Construction Material Suppliers &amp;{" "}
                <span className="text-[#774936]">Tipper Transport in Erode</span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#4A3B32] sm:text-lg">
                Supplying{" "}
                <strong className="font-semibold text-[#2B211B]">
                  M-Sand, P-Sand, Gravel, Bricks &amp; Cement
                </strong>{" "}
                in and around{" "}
                <strong className="font-semibold text-[#2B211B]">
                  Erode, Tirupur &amp; Namakkal
                </strong>{" "}
                since{" "}
                <strong className="font-semibold text-[#2B211B]">
                  {establishedYear}
                </strong>{" "}
                — direct quarry-to-site tipper delivery with transparent daily
                rates and verified unit loads.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <a
                  href={defaultWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#774936] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#774936]/25 transition hover:bg-[#613A2A]"
                >
                  <MessageCircle className="h-4 w-4" strokeWidth={2.3} />
                  Order on WhatsApp
                </a>
                <a
                  href={telHref}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#D6C7BC] bg-white/95 px-6 py-3.5 text-sm font-semibold text-[#2B211B] shadow-sm backdrop-blur-sm transition hover:border-[#774936] hover:bg-[#F7F2EE]"
                >
                  <Phone className="h-4 w-4 text-[#774936]" />
                  Call {phone}
                </a>
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#D6C7BC] bg-white/95 px-6 py-3.5 text-sm font-semibold text-[#2B211B] shadow-sm backdrop-blur-sm transition hover:border-[#774936] hover:bg-[#F7F2EE]"
                >
                  <MapPin className="h-4 w-4 text-[#774936]" />
                  Google Maps
                  <ExternalLink className="h-3.5 w-3.5 text-[#774936]" />
                </a>
              </div>

              <a
                href="#materials"
                className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-[#774936] transition hover:text-[#613A2A]"
              >
                Explore all material rates &amp; specs
                <ChevronRight className="h-4 w-4" />
              </a>

              {/* Quick Trust Strip */}
              <div className="mt-8 grid max-w-lg grid-cols-3 divide-x divide-[#E3D5CA] rounded-2xl border border-[#D6C7BC]/90 bg-white/90 p-3 shadow-sm backdrop-blur-sm sm:mt-9 sm:p-4">
                <div className="pr-2 sm:pr-4">
                  <p className="font-display text-base font-extrabold text-[#774936] sm:text-2xl">
                    Since {establishedYear}
                  </p>
                  <p className="text-[11px] text-[#5C4D43] sm:text-xs">
                    Trusted Supplier
                  </p>
                </div>
                <div className="px-2 sm:px-4">
                  <p className="font-display text-base font-extrabold text-[#774936] sm:text-2xl">
                    Same Day
                  </p>
                  <p className="text-[11px] text-[#5C4D43] sm:text-xs">Site Dispatch</p>
                </div>
                <div className="pl-2 sm:pl-4">
                  <p className="font-display text-base font-extrabold text-[#2B211B] sm:text-2xl">
                    100%
                  </p>
                  <p className="text-[11px] text-[#5C4D43] sm:text-xs">Verified Weight</p>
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
                    className="h-[240px] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 sm:h-[360px] lg:h-[420px]"
                  />
                </div>
                <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E3D5CA] bg-white/95 px-3.5 py-2.5 shadow-lg backdrop-blur-md sm:bottom-6 sm:left-6 sm:right-6 sm:gap-3 sm:px-5 sm:py-4">
                  <div>
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#774936]">
                      Direct Quarry Supply
                    </p>
                    <p className="font-display text-base font-bold text-[#2B211B]">
                      Zero Brokers • Honest Unit Loads
                    </p>
                  </div>
                  <span className="rounded-full border border-[#774936]/35 bg-[#EFE5DD] px-3 py-1 text-xs font-bold text-[#774936]">
                    1–6+ Units
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#774936]">
                About {companyName} • Est. {establishedYear}
              </p>
              <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[#2B211B] sm:text-4xl">
                Trusted Construction Material Suppliers for Builders &amp; Homeowners
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#5C4D43] sm:text-base">
                Serving customers since{" "}
                <strong className="font-semibold text-[#2B211B]">
                  {establishedYear}
                </strong>
                ,{" "}
                <strong className="font-semibold text-[#2B211B]">
                  {companyName} ({alternateName})
                </strong>{" "}
                is among the longest-running construction material suppliers at{" "}
                <strong className="font-semibold text-[#2B211B]">
                  {fullAddress}
                </strong>
                . We combine clean quarry-sourced materials with our own
                dedicated tipper fleet, delivering across{" "}
                <strong className="font-semibold text-[#2B211B]">
                  Erode, Perundurai, Bhavani, Tirupur, and Namakkal
                </strong>
                . Whether you need a single load of plastering sand for a home
                renovation or continuous daily dispatches for a commercial
                build, we deliver exact quantities on schedule.
              </p>

              <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {whyChooseUs.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="rounded-2xl border border-[#E3D5CA] bg-[#F7F2EE] p-4 transition hover:-translate-y-0.5 hover:border-[#774936] hover:bg-white hover:shadow-md"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#774936]/35 bg-[#EFE5DD] text-[#774936]">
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
          categories={categories}
          whatsappNumber={whatsappNumber}
          formattedUpdated={formattedUpdated}
        />

        {/* 5. Frequently Asked Questions (AEO Accordion) */}
        <FaqSection />

        {/* 6. Quick Quote & Dispatch Contact */}
        <section id="quote" className="scroll-mt-16 border-t border-[#D6C7BC] bg-[#EDE2D9] py-16 sm:py-24">
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="flex flex-col justify-center lg:col-span-5">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#774936]">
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
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#774936]" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#6E5D52]">
                      Direct Dispatch Phone
                    </p>
                    <a
                      href={telHref}
                      className="mt-0.5 inline-block font-display text-lg font-bold text-[#2B211B] transition hover:text-[#774936]"
                    >
                      {phone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 rounded-xl border border-[#D6C7BC] bg-white p-4 shadow-xs">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#774936]" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#6E5D52]">
                      Dispatch Hours
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-[#2B211B]">
                      Mon – Sun • 6:00 AM – 8:00 PM
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 rounded-xl border border-[#D6C7BC] bg-white p-4 shadow-xs">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#774936]" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#6E5D52]">
                      Stock Yard &amp; Service Areas
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-[#2B211B]">
                      {fullAddress}
                    </p>
                    <p className="mt-1 text-xs text-[#5C4D43]">
                      Construction material supply across Erode, Perundurai,
                      Bhavani, Tirupur &amp; Namakkal
                    </p>
                    <a
                      href={googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#774936] transition hover:text-[#613A2A] hover:underline"
                    >
                      <span>View Yard on Google Maps</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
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

            <div className="lg:col-span-12">
              <div className="overflow-hidden rounded-2xl border border-[#D6C7BC] bg-white p-2 shadow-sm">
                <iframe
                  title={`${companyName} (${alternateName}) Yard Location in Erode`}
                  src={googleMapsEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-64 w-full rounded-xl border-0 sm:h-72"
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#D6C7BC] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <div>
              <div className="flex items-center gap-3.5">
                <SsmLogo size="lg" />
                <span className="font-display text-xl font-extrabold text-[#2B211B]">
                  {companyName}
                </span>
              </div>
              <p className="mt-3 max-w-xs text-sm text-[#5C4D43]">
                Trusted transport &amp; construction material supplier since{" "}
                {establishedYear} — supplying M-Sand, P-Sand, Gravel, Bricks,
                and Cement in and around Erode, Tirupur, and Namakkal.
              </p>
            </div>

            <div>
              <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#6E5D52]">
                Contact Dispatch
              </h4>
              <div className="mt-3 flex flex-col gap-2 text-sm">
                <a
                  href={telHref}
                  className="inline-flex items-center gap-2 font-medium text-[#2B211B] transition hover:text-[#774936]"
                >
                  <Phone className="h-4 w-4 text-[#774936]" />
                  {phone}
                </a>
                <a
                  href={defaultWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 font-medium text-[#2B211B] transition hover:text-[#774936]"
                >
                  <MessageCircle className="h-4 w-4 text-[#774936]" />
                  Chat on WhatsApp
                </a>
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-start gap-2 font-medium text-[#2B211B] transition hover:text-[#774936]"
                >
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#774936]" />
                  <span>{fullAddress}</span>
                  <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#774936]" />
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

          <div className="mt-10 grid grid-cols-1 gap-6 border-t border-[#E3D5CA] pt-8 sm:grid-cols-2">
            <div>
              <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#6E5D52]">
                Materials
              </h4>
              <ul className="mt-3 space-y-2 text-sm">
                <li>
                  <a href="/materials/m-sand" className="font-medium text-[#2B211B] hover:text-[#774936]">
                    M-Sand rates
                  </a>
                </li>
                <li>
                  <a href="/materials/p-sand" className="font-medium text-[#2B211B] hover:text-[#774936]">
                    P-Sand rates
                  </a>
                </li>
                <li>
                  <a href="/materials/bricks" className="font-medium text-[#2B211B] hover:text-[#774936]">
                    Brick rates and units
                  </a>
                </li>
                <li>
                  <a href="/materials/cement" className="font-medium text-[#2B211B] hover:text-[#774936]">
                    Cement rates
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#6E5D52]">
                Delivery
              </h4>
              <ul className="mt-3 space-y-2 text-sm">
                <li>
                  <a href="/delivery/erode" className="font-medium text-[#2B211B] hover:text-[#774936]">
                    Erode, from the Moolapalayam yard
                  </a>
                </li>
                <li>
                  <a href="/delivery/tirupur" className="font-medium text-[#2B211B] hover:text-[#774936]">
                    Tirupur, loaded in Erode
                  </a>
                </li>
                <li>
                  <a href="/delivery/namakkal" className="font-medium text-[#2B211B] hover:text-[#774936]">
                    Namakkal, loaded in Erode
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-[#E3D5CA] pt-6 text-xs text-[#6E5D52] sm:flex-row">
            <p>
              © {new Date().getFullYear()} {companyName}. All rights reserved.
            </p>
            <p>Direct Quarry-to-Site Tipper Transport • Est. {establishedYear}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
