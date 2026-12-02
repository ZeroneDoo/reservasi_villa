import { Metadata } from "next";
import { ReservationPaymentView } from "@/presentation/modules/reservation/components/reservation-payment-view";

export const metadata: Metadata = {
  title: "Pembayaran Reservasi | VillaStay",
  description: "Selesaikan dan konfirmasi pembayaran reservasi villa Anda.",
};

export default async function ReservationPaymentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <main className="min-h-screen bg-surface-page">
      <ReservationPaymentView reservationId={id} />
    </main>
  );
}