import type { Metadata } from "next";
import { isOwnerAuthenticated } from "@/lib/auth";
import { getMaterials } from "@/lib/materials";
import OwnerDashboard from "@/components/OwnerDashboard";

export const instant = false;

export const metadata: Metadata = {
  title: "Owner Dashboard — Avunor Transport",
  description: "Manage live bulk pricing for Avunor construction materials.",
};

export default async function OwnerPage() {
  const [authenticated, materials] = await Promise.all([
    isOwnerAuthenticated(),
    getMaterials(),
  ]);

  return (
    <OwnerDashboard
      initialMaterials={materials}
      initialAuthenticated={authenticated}
    />
  );
}
