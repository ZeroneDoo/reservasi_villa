import type { Metadata } from "next";
import { OwnerOverviewView } from "@/presentation/modules/owner/components/owner-overview-view";

export const metadata: Metadata = {
  title: "Dashboard Owner | VillaStay",
};

export default function OwnerDashboardPage() {
  return <OwnerOverviewView />;
}