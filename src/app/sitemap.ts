import type { MetadataRoute } from "next";
import { getMaterials } from "@/lib/materials";
import { siteUrl } from "@/lib/siteUrl";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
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
      lastModified: latestUpdated ? new Date(latestUpdated) : undefined,
    },
  ];
}
