import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { verifyPortalSecret } from "@/lib/portal";
import { isOwnerAuthenticated } from "@/lib/auth";
import { getMaterials } from "@/lib/materials";
import { getCategories } from "@/lib/categories";
import OwnerDashboard from "@/components/OwnerDashboard";

export const instant = false;

export const metadata: Metadata = {
  title: "Yard Console",
  robots: { index: false, follow: false, nocache: true },
};

interface PortalPageProps {
  params: Promise<{ secret: string }>;
}

export default async function PortalPage({ params }: PortalPageProps) {
  const { secret } = await params;

  if (!verifyPortalSecret(secret)) {
    notFound();
  }

  const [authenticated, materials, categories] = await Promise.all([
    isOwnerAuthenticated(),
    getMaterials(),
    getCategories(),
  ]);

  return (
    <OwnerDashboard
      initialMaterials={materials}
      initialCategories={categories}
      initialAuthenticated={authenticated}
    />
  );
}
