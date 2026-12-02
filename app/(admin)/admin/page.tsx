import type { Metadata } from "next";
import { AdminOverviewView } from "@/presentation/modules/admin/components/admin-overview-view";

export const metadata: Metadata = {
  title: "Dashboard Admin | VillaStay",
};

export default function AdminDashboardPage() {
  return <AdminOverviewView />;
}