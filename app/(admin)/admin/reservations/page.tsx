import type { Metadata } from "next";
import { AdminReservationsView } from "@/presentation/modules/admin/components/admin-reservations-view";

export const metadata: Metadata = {
  title: "Monitor Reservasi | Panel Admin VillaStay",
};

export default function AdminReservationsPage() {
  return <AdminReservationsView />;
}