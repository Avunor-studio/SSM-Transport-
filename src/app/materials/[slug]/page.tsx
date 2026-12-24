import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PublicPageShell } from "@/components/PublicPageShell";
import { getMaterials } from "@/lib/materials";
import {
  DELIVERY_PAGES,
  MATERIAL_PAGES,
  absoluteUrl,
  getMaterialPage,
} from "@/lib/publicCatalog";
import { siteUrl } from "@/lib/siteUrl";

export const instant = false;

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

type Params = { slug: string };

export function generateStaticParams() {
  return MATERIAL_PAGES.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = getMaterialPage(slug);
  if (!page) return {};
  const url = absoluteUrl(`/materials/${page.slug}`);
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
      images: [{ url: page.image, alt: page.imageAlt }],
    },
    robots: { index: true, follow: true },
  };
}

export default async function MaterialPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const page = getMaterialPage(slug);
  if (!page) notFound();

  const materials = await getMaterials();
  const material = materials.find((item) => item.id === page.materialId);
  if (!material) notFound();

  const rows =
    material.variants && material.variants.length > 0
      ? material.variants
      : [material];
  const updated = new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(material.updatedAt));
  const pageUrl = absoluteUrl(`/materials/${page.slug}`);
  const phone = process.env.NEXT_PUBLIC_PHONE?.trim() || "+919842313766";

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
            name: page.navLabel,
            item: pageUrl,
          },
        ],
      },
      {
        "@type": "ItemList",
        name: `${page.navLabel} rates at SSM Transport`,
        itemListElement: rows.map((row, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "Product",
            name: row.name,
            description: row.subtitle,
            image: `${siteUrl}${page.image}`,
            offers: {
              "@type": "Offer",
              priceCurrency: "INR",
              price: row.price,
              availability: "https://schema.org/InStock",
              url: pageUrl,
              priceSpecification: {
                "@type": "UnitPriceSpecification",
                priceCurrency: "INR",
                price: row.price,
                unitText: row.unit,
              },
            },
          },
        })),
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
      <p className="text-sm text-[#6E5D52]">
        <a href="/" className="font-semibold text-[#774936] hover:text-[#613A2A]">
          SSM Transport
        </a>
        <span aria-hidden="true"> / </span>
        {page.navLabel}
      </p>
      <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
        {page.heading}
      </h1>
      <p className="mt-3 text-sm text-[#6E5D52]">Yard rates as of {updated}</p>
      {page.paragraphs.map((paragraph) => (
        <p key={paragraph} className="mt-4 text-base leading-relaxed text-[#4A3B32]">
          {paragraph}
        </p>
      ))}
      <img
        src={page.image}
        alt={page.imageAlt}
        className="mt-6 aspect-[16/9] w-full rounded-2xl border border-[#D6C7BC] object-cover"
      />
      <h2 className="mt-8 font-display text-2xl font-bold">Yard rates</h2>
      <p className="mt-2 text-sm leading-relaxed text-[#5C4D43]">{page.unitNote}</p>
      <div className="mt-4 overflow-hidden rounded-2xl border border-[#D6C7BC] bg-white">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">{page.navLabel} yard rates</caption>
          <thead className="bg-[#F7F2EE] text-xs uppercase tracking-wider text-[#6E5D52]">
            <tr>
              <th scope="col" className="px-4 py-3 font-semibold">
                Material
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Rate
              </th>
              <th scope="col" className="px-4 py-3 font-semibold">
                Unit
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-t border-[#E3D5CA]">
                <th scope="row" className="px-4 py-3 font-semibold text-[#2B211B]">
                  {row.name}
                  {row.subtitle ? (
                    <span className="mt-0.5 block text-xs font-normal text-[#6E5D52]">
                      {row.subtitle}
                    </span>
                  ) : null}
                </th>
                <td className="px-4 py-3">{inrFormatter.format(row.price)}</td>
                <td className="px-4 py-3">{row.unit}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h2 className="mt-8 font-display text-2xl font-bold">Delivery from this yard</h2>
      <ul className="mt-3 space-y-2 text-sm">
        {DELIVERY_PAGES.map((city) => (
          <li key={city.slug}>
            <a
              href={`/delivery/${city.slug}`}
              className="font-semibold text-[#774936] hover:text-[#613A2A]"
            >
              {city.city} delivery
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-base leading-relaxed text-[#4A3B32]">
        Call {phone}, or send the material, quantity, and site area through the{" "}
        <a href="/#quote" className="font-semibold text-[#774936] hover:text-[#613A2A]">
          Quick Quote
        </a>
        . Other rates stay on the{" "}
        <a href="/#materials" className="font-semibold text-[#774936] hover:text-[#613A2A]">
          homepage rate board
        </a>
        .
      </p>
    </PublicPageShell>
  );
}
