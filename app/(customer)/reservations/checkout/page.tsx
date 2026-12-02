import { Suspense } from "react";
import { Metadata } from "next";
import { ReservationCheckoutView } from "@/presentation/modules/reservation/components/reservation-checkout-view";

export const metadata: Metadata = {
  title: "Checkout Reservasi Villa | VillaStay",
  description: "Konfirmasi jadwal menginap, voucher, dan pembayaran reservasi villa.",
};

export default function ReservationCheckoutPage() {
  return (
    <main className="min-h-screen bg-surface-page">
      <Suspense
        fallback={
          <div className="app-container py-10">
            <div className="h-80 animate-pulse rounded-2xl bg-white" />
          </div>
        }
      >
        <ReservationCheckoutView />
      </Suspense>
    </main>
  );
}