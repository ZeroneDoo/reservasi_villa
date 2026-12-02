"use client";

import { useMemo, useState } from "react";
import {
  Building2,
  CheckCircle2,
  Copy,
  FileText,
  MapPin,
  Printer,
  Sparkles,
} from "lucide-react";
import { PaymentEntity, ReservationEntity } from "@/data/models/reservation.model";
import { useToast } from "@/presentation/components/toast-provider";
import {
  getPaymentMethodMeta,
  PaymentMethodLogo,
} from "./payment-method-selector";

function formatRupiah(amount: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDateID(dateInput: string | Date) {
  return new Date(dateInput).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

function formatDateTimeWIB(dateInput: string | Date) {
  return new Date(dateInput).toLocaleString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  });
}

export function ReservationInvoiceCard({
  reservation,
  payment,
  onReplayConfirmation,
}: {
  reservation: ReservationEntity;
  payment?: PaymentEntity;
  onReplayConfirmation: () => void;
}) {
  const toast = useToast();
  const [copiedInvoice, setCopiedInvoice] = useState(false);

  const paidDate = payment?.paidAt ?? reservation.createdAt;
  const invoiceNumber = useMemo(() => {
    const d = new Date(paidDate);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `INV/${yyyy}${mm}${dd}/${reservation.bookingCode}`;
  }, [paidDate, reservation.bookingCode]);

  const nights = useMemo(() => {
    const start = new Date(reservation.checkInDate).getTime();
    const end = new Date(reservation.checkOutDate).getTime();
    return Math.max(1, Math.round((end - start) / (1000 * 60 * 60 * 24)));
  }, [reservation.checkInDate, reservation.checkOutDate]);

  const methodMeta = getPaymentMethodMeta(
    payment?.paymentMethod || payment?.bankCode
  );

  async function handleCopyInvoice() {
    try {
      await navigator.clipboard.writeText(invoiceNumber);
      setCopiedInvoice(true);
      toast.success("Nomor Invoice Tersalin", invoiceNumber);
      setTimeout(() => setCopiedInvoice(false), 2000);
    } catch {
      toast.error("Gagal Menyalin", "Silakan salin nomor invoice secara manual.");
    }
  }

  return (
    <section
      aria-label="Invoice Pembayaran Resmi"
      className="rounded-2xl border border-teal-primary/30 bg-white shadow-[0_12px_36px_rgba(19,42,46,0.08)] print:border-slate-300 print:shadow-none"
    >
      {/* Header Atas Invoice */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border-soft bg-teal-mist/55 px-6 py-6 sm:px-8">
        <div>
          <div className="flex items-center gap-2 text-teal-primary">
            <FileText aria-hidden="true" className="h-5 w-5" />
            <span className="text-xs font-bold uppercase tracking-widest">
              VillaStay Indonesia
            </span>
          </div>
          <h2 className="mt-1.5 text-xl font-bold tracking-tight text-pine-dark sm:text-2xl">
            INVOICE PEMBAYARAN
          </h2>
          <p className="mt-1 font-mono text-xs font-semibold text-teal-hover">
            {invoiceNumber}
          </p>
        </div>

        {/* Stempel LUNAS ala Marketplace */}
        <div className="flex flex-col items-start sm:items-end">
          <div className="inline-flex items-center gap-1.5 rounded-lg border-2 border-teal-primary bg-teal-tint px-4 py-1.5 text-sm font-extrabold tracking-wider text-teal-hover uppercase">
            <CheckCircle2 aria-hidden="true" className="h-4 w-4 text-teal-primary" />
            <span>LUNAS / PAID</span>
          </div>
          <p className="mt-2 text-xs text-pine-muted">
            Dibayar pada:{" "}
            <strong className="font-semibold text-pine-dark">
              {formatDateTimeWIB(paidDate)} WIB
            </strong>
          </p>
        </div>
      </div>

      {/* Informasi Pemesan & Kanal Pembayaran (2 Kolom) */}
      <div className="grid grid-cols-1 gap-6 border-b border-border-soft px-6 py-6 sm:grid-cols-2 sm:px-8">
        <div className="space-y-1.5">
          <p className="text-xs font-bold uppercase tracking-wider text-pine-muted">
            Diterbitkan Untuk (Pemesan)
          </p>
          <p className="text-base font-bold text-pine-dark">
            {reservation.customer?.name || "Tamu Terverifikasi"}
          </p>
          {reservation.customer?.email && (
            <p className="text-xs text-pine-muted">{reservation.customer.email}</p>
          )}
          {reservation.customer?.phoneNumber && (
            <p className="text-xs text-pine-muted">
              Telp: {reservation.customer.phoneNumber}
            </p>
          )}
          <div className="pt-2">
            <span className="inline-block rounded-md bg-slate-100 px-2.5 py-1 font-mono text-xs font-semibold text-pine-dark">
              Kode Booking: {reservation.bookingCode}
            </span>
          </div>
        </div>

        <div className="space-y-2 sm:border-l sm:border-border-soft sm:pl-6">
          <p className="text-xs font-bold uppercase tracking-wider text-pine-muted">
            Metode & Referensi Pembayaran
          </p>
          <div className="flex items-center gap-3 pt-0.5">
            <PaymentMethodLogo methodId={methodMeta.id} className="h-9 w-14" />
            <div>
              <p className="text-sm font-bold text-pine-dark">{methodMeta.label}</p>
              {payment?.transactionCode && (
                <p className="font-mono text-xs text-pine-muted">
                  Ref: {payment.transactionCode}
                </p>
              )}
            </div>
          </div>
          {payment?.vaNumber && (
            <p className="font-mono text-xs text-pine-muted">
              No. Virtual Account: <strong className="text-pine-dark">{payment.vaNumber}</strong>
            </p>
          )}
        </div>
      </div>

      {/* Ringkasan Properti Villa */}
      <div className="border-b border-border-soft px-6 py-5 sm:px-8">
        <p className="text-xs font-bold uppercase tracking-wider text-pine-muted">
          Detail Properti Menginap
        </p>
        <div className="mt-3 flex items-center gap-4 rounded-xl border border-border-soft bg-teal-mist/30 p-3.5">
          {reservation.villa?.thumbnailUrl ? (
            <img
              src={reservation.villa.thumbnailUrl}
              alt={reservation.villa.name}
              width={80}
              height={64}
              className="h-16 w-20 shrink-0 rounded-lg object-cover"
            />
          ) : (
            <div className="flex h-16 w-20 shrink-0 items-center justify-center rounded-lg bg-teal-tint text-teal-primary">
              <Building2 aria-hidden="true" className="h-6 w-6" />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-base font-bold text-pine-dark">
              {reservation.villa?.name || "Properti Villa Terverifikasi"}
            </h3>
            {reservation.villa?.address && (
              <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-pine-muted">
                <MapPin aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-teal-primary" />
                <span>{reservation.villa.address}</span>
              </p>
            )}
            <p className="mt-1.5 text-xs font-semibold text-teal-hover">
              Check-in {formatDateID(reservation.checkInDate)} s/d Check-out{" "}
              {formatDateID(reservation.checkOutDate)} ({reservation.guestCount} Tamu)
            </p>
          </div>
        </div>
      </div>

      {/* Tabel Rincian Item & Biaya ala Marketplace */}
      <div className="px-6 py-6 sm:px-8">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border-soft text-xs font-bold uppercase tracking-wider text-pine-muted">
                <th className="pb-3 pr-4">Keterangan Transaksi</th>
                <th className="pb-3 px-3 text-center">Durasi</th>
                <th className="pb-3 px-3 text-right">Tarif / Malam</th>
                <th className="pb-3 pl-3 text-right">Subtotal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-soft">
              <tr>
                <td className="py-4 pr-4">
                  <p className="font-semibold text-pine-dark">
                    Sewa {reservation.villa?.name || "Villa"}
                  </p>
                  <p className="mt-0.5 text-xs text-pine-muted">
                    {formatDateID(reservation.checkInDate)} -{" "}
                    {formatDateID(reservation.checkOutDate)} ({reservation.guestCount} Tamu)
                  </p>
                  {reservation.offerId && (
                    <span className="mt-1 inline-block rounded bg-teal-tint px-2 py-0.5 text-[11px] font-semibold text-teal-hover">
                      Harga Kesepakatan Negosiasi
                    </span>
                  )}
                </td>
                <td className="py-4 px-3 text-center font-medium text-pine-dark">
                  {nights} Malam
                </td>
                <td className="py-4 px-3 text-right font-medium text-pine-dark">
                  {formatRupiah(reservation.pricePerNightSnapshot)}
                </td>
                <td className="py-4 pl-3 text-right font-semibold text-pine-dark">
                  {formatRupiah(reservation.subtotal)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Kalkulasi Total Pembayaran */}
        <div className="mt-4 flex justify-end border-t border-border-soft pt-4">
          <div className="w-full space-y-2 text-sm sm:max-w-xs">
            <div className="flex justify-between text-pine-muted">
              <span>Subtotal Sewa</span>
              <span className="font-semibold text-pine-dark">
                {formatRupiah(reservation.subtotal)}
              </span>
            </div>

            {reservation.totalDiscount > 0 && (
              <div className="flex justify-between text-teal-hover">
                <span>Potongan Voucher</span>
                <span className="font-semibold">
                  - {formatRupiah(reservation.totalDiscount)}
                </span>
              </div>
            )}

            <div className="flex justify-between text-pine-muted">
              <span>Biaya Layanan Platform</span>
              <span className="font-semibold text-teal-hover">Gratis</span>
            </div>

            <div className="flex items-baseline justify-between border-t border-dashed border-border-soft pt-3">
              <span className="text-base font-bold text-pine-dark">Total Lunas</span>
              <span className="text-xl font-extrabold text-terracotta-accent">
                {formatRupiah(reservation.totalPrice)}
              </span>
            </div>
          </div>
        </div>

        {/* Catatan Sah & Tombol Aksi Cetak */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-soft bg-teal-mist/40 px-4 py-3.5 print:hidden">
          <p className="text-xs text-pine-muted">
            Invoice ini diterbitkan secara otomatis oleh sistem VillaStay dan merupakan bukti pembayaran yang sah.
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyInvoice}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-border-soft bg-white px-3.5 text-xs font-semibold text-pine-dark hover:bg-teal-mist"
            >
              <Copy aria-hidden="true" className="h-4 w-4 text-teal-primary" />
              <span>{copiedInvoice ? "Tersalin" : "Salin No. Invoice"}</span>
            </button>

            <button
              type="button"
              onClick={onReplayConfirmation}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-teal-primary/35 bg-white px-3.5 text-xs font-semibold text-teal-hover hover:bg-teal-tint"
            >
              <Sparkles aria-hidden="true" className="h-4 w-4 text-teal-primary" />
              <span>Bukti Konfirmasi</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-teal-primary px-4 text-xs font-semibold text-white hover:bg-teal-hover"
            >
              <Printer aria-hidden="true" className="h-4 w-4" />
              <span>Cetak / Simpan PDF</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}