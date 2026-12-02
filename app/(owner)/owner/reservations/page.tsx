import type { Metadata } from "next";
import { OwnerReservationsView } from "@/presentation/modules/owner/components/owner-reservations-view";

export const metadata: Metadata = {
  title: "Reservasi Masuk | VillaStay",
};

export default function OwnerReservationsPage() {
  return <OwnerReservationsView />;
}