import type { Metadata } from "next";
import { AdminVillasView } from "@/presentation/modules/admin/components/admin-villas-view";

export const metadata: Metadata = {
  title: "Moderasi Villa | Panel Admin VillaStay",
};

export default function AdminVillasPage() {
  return <AdminVillasView />;
}