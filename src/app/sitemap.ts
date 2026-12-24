import type { MetadataRoute } from "next";
import { getMaterials } from "@/lib/materials";
import { DELIVERY_PAGES, MATERIAL_PAGES, absoluteUrl } from "@/lib/publicCatalog";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const materials = await getMaterials();
  const latestUpdated = materials.reduce((latest, material) => {
    const timestamp = Date.parse(material.updatedAt);
    return Number.isFinite(timestamp) && timestamp > latest
      ? timestamp
      : latest;
  }, 0);
  const lastModified = latestUpdated ? new Date(latestUpdated) : undefined;
  const paths = [
    "/",
    ...MATERIAL_PAGES.map((page) => `/materials/${page.slug}`),
    ...DELIVERY_PAGES.map((page) => `/delivery/${page.slug}`),
  ];

  return paths.map((path) => ({
    url: absoluteUrl(path),
    lastModified,
  }));
}
