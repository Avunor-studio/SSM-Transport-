import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PublicPageShell } from "@/components/PublicPageShell";
import { getBusinessContact } from "@/lib/businessInfo";
import {
  DELIVERY_PAGES,
  MATERIAL_PAGES,
  absoluteUrl,
  getDeliveryPage,
} from "@/lib/publicCatalog";
import { siteUrl } from "@/lib/siteUrl";

export const instant = false;

type Params = { city: string };

export function generateStaticParams() {
  return DELIVERY_PAGES.map((page) => ({ city: page.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { city } = await params;
  const page = getDeliveryPage(city);
  if (!page) return {};
  const url = absoluteUrl(`/delivery/${page.slug}`);
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: url },
    openGraph: {
      title: page.title,
      description: page.description,
      url,
      siteName: "SSM Transport",
      type: "website",
      locale: "en_IN",
      images: [
        {
          url: "/images/fleet-delivery.jpg",
          alt: "SSM Transport tipper leaving for a site delivery",
        },
      ],
    },
    robots: { index: true, follow: true },
  };
}

export default async function DeliveryPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { city } = await params;
  const page = getDeliveryPage(city);
  if (!page) notFound();

  const pageUrl = absoluteUrl(`/delivery/${page.slug}`);
  const { phone, fullAddress, googleMapsUrl } = getBusinessContact();
  const otherCities = DELIVERY_PAGES.filter((item) => item.slug !== page.slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "SSM Transport",
            item: `${siteUrl}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: `${page.city} delivery`,
            item: pageUrl,
          },
        ],
      },
      {
        "@type": "Service",
        name: `Tipper delivery to ${page.city}`,
        serviceType: "Building materials delivery",
        url: pageUrl,
        provider: { "@id": `${siteUrl}/#business` },
        areaServed: { "@type": "City", name: page.city },
        description: page.description,
      },
    ],
  };

  return (
    <PublicPageShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <p className="text-sm text-[#52444B]">
        <Link href="/" className="font-semibold text-[#8F3D4C] hover:text-[#722D3A]">
          SSM Transport
        </Link>
        <span aria-hidden="true"> / </span>
        {page.city} delivery
      </p>
      <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-[#181316] sm:text-5xl">
        {page.heading}
      </h1>
      {page.paragraphs.map((paragraph) => (
        <p key={paragraph} className="mt-4 text-base leading-relaxed text-[#52444B]">
          {paragraph}
        </p>
      ))}
      <img
        src="/images/fleet-delivery.jpg"
        alt="SSM Transport tipper used for site delivery"
        className="mt-6 aspect-[16/9] w-full border border-[#DECBD0] object-cover"
      />
      <h2 className="mt-8 font-display text-3xl font-bold text-[#181316]">Materials on the load</h2>
      <ul className="mt-3 space-y-2 text-sm">
        {MATERIAL_PAGES.map((material) => (
          <li key={material.slug}>
            <Link
              href={`/materials/${material.slug}`}
              className="font-semibold text-[#8F3D4C] hover:text-[#722D3A] hover:underline"
            >
              {material.navLabel} rates and units
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm leading-relaxed text-[#52444B]">
        Blue metal and gravel stay on the{" "}
        <Link href="/#materials" className="font-semibold text-[#8F3D4C] hover:text-[#722D3A] hover:underline">
          homepage rate board
        </Link>
        . Both are sold per unit (100 cubic feet).
      </p>
      <h2 className="mt-8 font-display text-3xl font-bold text-[#181316]">Book the tipper</h2>
      <p className="mt-3 text-base leading-relaxed text-[#52444B]">
        Call {phone} or use the{" "}
        <Link href="/#quote" className="font-semibold text-[#8F3D4C] hover:text-[#722D3A] hover:underline">
          Quick Quote
        </Link>{" "}
        and name the site in {page.city}. The yard address published on this site is{" "}
        {fullAddress} (
        <a
          href={googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-[#8F3D4C] hover:text-[#722D3A] hover:underline"
        >
          view on Google Maps
        </a>
        ).
      </p>
      <h2 className="mt-8 font-display text-3xl font-bold text-[#181316]">Other delivery notes</h2>
      <ul className="mt-3 space-y-2 text-sm">
        {otherCities.map((item) => (
          <li key={item.slug}>
            <Link
              href={`/delivery/${item.slug}`}
              className="font-semibold text-[#8F3D4C] hover:text-[#722D3A] hover:underline"
            >
              {item.city} delivery
            </Link>
          </li>
        ))}
      </ul>
    </PublicPageShell>
  );
}
