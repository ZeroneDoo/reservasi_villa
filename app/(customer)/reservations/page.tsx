import { Metadata } from "next";
import { CustomerReservationsView } from "@/presentation/modules/reservation/components/customer-reservations-view";

export const metadata: Metadata = {
  title: "Reservasi Saya | VillaStay",
  description: "Daftar pemesanan villa dan status pembayaran Anda.",
};

export default function CustomerReservationsPage() {
  return (
    <main className="min-h-screen bg-surface-page">
      <CustomerReservationsView />
    </main>
  );
}