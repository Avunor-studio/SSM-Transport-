import type { MetadataRoute } from "next";
import { getMaterials } from "@/lib/materials";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://ssmtransport.in"
  ).replace(/\/$/, "");

  const materials = await getMaterials();
  const latestUpdated = materials.reduce((latest, material) => {
    const timestamp = Date.parse(material.updatedAt);
    return Number.isFinite(timestamp) && timestamp > latest
      ? timestamp
      : latest;
  }, 0);

  return [
    {
      url: `${siteUrl}/`,
      lastModified: latestUpdated ? new Date(latestUpdated) : new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
  ];
}
