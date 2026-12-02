import { AdminOwnerApplicationsView } from "@/presentation/modules/admin/components/admin-owner-applications-view";
import type { Metadata } from "next";
// import { AdminVerificationsView } from "@/presentation/modules/admin/components/admin-verifications-view";

export const metadata: Metadata = {
  title: "Verifikasi Owner | Panel Admin VillaStay",
};

export default function AdminVerificationsPage() {
  // return <AdminVerificationsView />;
  return <AdminOwnerApplicationsView />
}