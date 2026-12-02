import type { Metadata } from "next";
import { OwnerVillasView } from "@/presentation/modules/owner/components/owner-villas-view";

export const metadata: Metadata = {
  title: "Kelola Villa Saya | VillaStay",
};

export default function OwnerVillasPage() {
  return <OwnerVillasView />;
}