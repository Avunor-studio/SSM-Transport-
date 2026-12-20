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

  const companyName =
    process.env.NEXT_PUBLIC_COMPANY_NAME?.trim() || "SSM Transport";
  const phone = process.env.NEXT_PUBLIC_PHONE?.trim() || "+919842313766";
  const whatsappNumber =
    process.env.NEXT_PUBLIC_WHATSAPP?.trim() || "9842313766";
  const stockAddress =
    process.env.NEXT_PUBLIC_STOCK_ADDRESS?.trim() || "Moolapalayam, Erode";

  return (
    <OwnerDashboard
      initialMaterials={materials}
      initialCategories={categories}
      initialAuthenticated={authenticated}
      companyName={companyName}
      phone={phone}
      whatsappNumber={whatsappNumber}
      stockAddress={stockAddress}
      serviceAreas="Erode, Tirupur & Namakkal"
    />
  );
}
