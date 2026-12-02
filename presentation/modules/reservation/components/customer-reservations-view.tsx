"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
  Moon,
  Search,
  Star,
  XCircle,
} from "lucide-react";
import {
  ReservationEntity,
  ReservationStatus,
} from "@/data/models/reservation.model";
import { GeometricCornerAccent } from "@/presentation/components/geometric-corner-accent";
import { useToast } from "@/presentation/components/toast-provider";
import {
  useCancelReservationPayment,
  useReservations,
} from "../hooks/use-reservations";
import { CreateReviewModal } from "../../review/components/create-review-modal";

type StatusFilter = "ALL" | "PENDING_PAYMENT" | "CONFIRMED" | "OTHER";

function formatRupiah(amount: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDateWithDay(dateInput: string | Date) {
  return new Date(dateInput).toLocaleDateString("id-ID", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function calculateNights(checkIn: string | Date, checkOut: string | Date) {
  const start = new Date(checkIn).getTime();
  const end = new Date(checkOut).getTime();
  const diffDays = Math.round((end - start) / (1000 * 60 * 60 * 24));
  return Math.max(1, diffDays);
}

function getStatusBadge(status: ReservationStatus) {
  switch (status) {
    case "PENDING_PAYMENT":
      return {
        label: "Menunggu Pembayaran",
        className:
          "bg-amber-100 text-amber-900 border-amber-300 shadow-[0_1px_2px_rgba(19,42,46,0.05)]",
        Icon: Clock,
      };
    case "CONFIRMED":
      return {
        label: "Terkonfirmasi (Lunas)",
        className:
          "bg-teal-primary text-white border-teal-primary shadow-[0_1px_2px_rgba(19,42,46,0.08)]",
        Icon: CheckCircle2,
      };
    case "CHECKED_IN":
      return {
        label: "Sedang Menginap",
        className:
          "bg-pine-dark text-white border-pine-dark shadow-[0_1px_2px_rgba(19,42,46,0.08)]",
        Icon: CheckCircle2,
      };
    case "COMPLETED":
      return {
        label: "Selesai",
        className:
          "bg-white text-pine-dark border-pine-muted/35 shadow-[0_1px_2px_rgba(19,42,46,0.06)]",
        Icon: CheckCircle2,
      };
    default:
      return {
        label: status === "EXPIRED" ? "Kedaluwarsa" : "Dibatalkan",
        className:
          "bg-red-100 text-red-800 border-red-300 shadow-[0_1px_2px_rgba(19,42,46,0.05)]",
        Icon: XCircle,
      };
  }
}

export function CustomerReservationsView() {
  const toast = useToast();
  const { data: reservations, isLoading, isError, error, refetch } = useReservations();
  const cancelPaymentMutation = useCancelReservationPayment();

  const [activeFilter, setActiveFilter] = useState<StatusFilter>("ALL");
  const [cancellingTarget, setCancellingTarget] = useState<ReservationEntity | null>(
    null
  );
  const [cancelReason, setCancelReason] = useState("");
  const [reviewTarget, setReviewTarget] = useState<{
    reservationId: string;
    bookingCode: string;
    villaName: string;
    villaSlug?: string;
  } | null>(null);

  const filteredList = useMemo(() => {
    if (!reservations) return [];
    if (activeFilter === "ALL") return reservations;
    if (activeFilter === "PENDING_PAYMENT") {
      return reservations.filter((r) => r.status === "PENDING_PAYMENT");
    }
    if (activeFilter === "CONFIRMED") {
      return reservations.filter(
        (r) => r.status === "CONFIRMED" || r.status === "CHECKED_IN"
      );
    }
    return reservations.filter(
      (r) =>
        r.status === "COMPLETED" ||
        r.status === "CANCELLED" ||
        r.status === "EXPIRED"
    );
  }, [reservations, activeFilter]);

  async function handleConfirmCardCancel() {
    if (!cancellingTarget) return;
    try {
      await cancelPaymentMutation.mutateAsync({
        reservationId: cancellingTarget.id,
        reason: cancelReason,
      });
      toast.info(
        "Pembayaran Dibatalkan",
        `Reservasi ${cancellingTarget.bookingCode} telah dibatalkan.`
      );
      setCancellingTarget(null);
      setCancelReason("");
    } catch (err) {
      toast.error(
        "Gagal Membatalkan",
        err instanceof Error ? err.message : "Terjadi kendala saat membatalkan reservasi."
      );
    }
  }

  const filterTabs: { key: StatusFilter; label: string }[] = [
    { key: "ALL", label: "Semua Pesanan" },
    { key: "PENDING_PAYMENT", label: "Menunggu Bayar" },
    { key: "CONFIRMED", label: "Terkonfirmasi" },
    { key: "OTHER", label: "Riwayat Lainnya" },
  ];

  return (
    <div className="pb-12">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border-soft bg-white py-8">
        <GeometricCornerAccent variant="hero" />

        <div className="app-container relative z-10">
          <h1 className="text-2xl font-bold tracking-tight text-pine-dark sm:text-3xl">
            Reservasi Villa Saya
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-pine-muted">
            Pantau jadwal menginap, selesaikan pembayaran, dan unduh invoice resmi Anda.
          </p>

          <div
            role="tablist"
            aria-label="Filter status reservasi"
            className="mt-6 flex flex-wrap gap-2"
          >
            {filterTabs.map((tab) => {
              const active = activeFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveFilter(tab.key)}
                  className={`min-h-[44px] rounded-lg px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary ${active
                    ? "bg-teal-primary text-white shadow-[0_1px_2px_rgba(15,118,110,0.2)]"
                    : "border border-border-soft bg-white/95 text-pine-dark hover:bg-teal-mist"
                    }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Daftar Kartu Reservasi */}
      <div className="app-container mt-7">
        {isLoading && (
          <div className="space-y-4" aria-busy="true" aria-label="Memuat daftar reservasi">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-44 animate-pulse rounded-xl border border-border-soft bg-white"
              />
            ))}
          </div>
        )}

        {isError && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-white p-8 text-center"
          >
            <AlertCircle aria-hidden="true" className="mx-auto h-9 w-9 text-red-700" />
            <h2 className="mt-3 text-lg font-bold text-pine-dark">
              Gagal Memuat Daftar Reservasi
            </h2>
            <p className="mt-1 text-sm text-pine-muted">
              {error instanceof Error ? error.message : "Terjadi kendala saat mengambil data."}
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-teal-primary px-5 text-sm font-semibold text-white hover:bg-teal-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
            >
              Coba Lagi
            </button>
          </div>
        )}

        {!isLoading && !isError && filteredList.length === 0 && (
          <div className="rounded-xl border border-border-soft bg-white p-10 text-center">
            <Calendar aria-hidden="true" className="mx-auto h-10 w-10 text-teal-primary" />
            <h2 className="mt-3 text-lg font-bold text-pine-dark">
              Belum Ada Reservasi pada Kategori Ini
            </h2>
            <p className="mt-1 text-sm text-pine-muted">
              Jelajahi pilihan villa terverifikasi dan ajukan jadwal menginap atau survey lokasi.
            </p>
            <Link
              href="/villas"
              className="mt-6 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-teal-primary px-5 text-sm font-semibold text-white hover:bg-teal-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
            >
              <Search aria-hidden="true" className="h-4 w-4" />
              <span>Cari Villa di Katalog</span>
            </Link>
          </div>
        )}

        {!isLoading && !isError && filteredList.length > 0 && (
          <div className="space-y-4">
            {filteredList.map((reservation) => {
              const badge = getStatusBadge(reservation.status);
              const StatusIcon = badge.Icon;
              const nights = calculateNights(
                reservation.checkInDate,
                reservation.checkOutDate
              );
              const villaName =
                reservation.villa?.name || "Villa Terverifikasi VillaStay";
              const villaImage =
                reservation.villa?.thumbnailUrl || // ganti sesuai properti foto di ReservationVillaSummary
                "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80";

              return (
                <article
                  key={reservation.id}
                  className="group relative overflow-hidden rounded-xl border border-border-soft bg-white shadow-[0_1px_3px_rgba(19,42,46,0.05)] transition-colors hover:border-teal-primary/40"
                >
                  <GeometricCornerAccent variant="card" />

                  <div className="relative z-10 flex flex-col lg:flex-row">
                    {/* Kolom Kiri: Thumbnail Properti & Kode Booking */}
                    <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-teal-mist sm:aspect-[16/8] lg:aspect-auto lg:w-64">
                      <img
                        src={villaImage}
                        alt={villaName}
                        width={480}
                        height={320}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                      <span className="absolute left-3 top-3 rounded-md bg-pine-dark/90 px-2.5 py-1 font-mono text-xs font-bold tracking-wide text-white">
                        {reservation.bookingCode}
                      </span>
                    </div>

                    {/* Kolom Tengah & Kanan */}
                    <div className="flex flex-1 flex-col justify-between gap-4 p-4 sm:p-5 lg:flex-row lg:items-stretch">
                      <div className="flex flex-col justify-between space-y-4">
                        <div>
                          <h2 className="text-base font-bold text-pine-dark sm:text-lg">
                            {villaName}
                          </h2>

                          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                            <div>
                              <p className="text-[11px] font-semibold tracking-wider text-pine-muted uppercase">
                                Check-in
                              </p>
                              <p className="mt-0.5 inline-flex items-center gap-1.5 text-sm font-semibold text-pine-dark">
                                <Calendar
                                  aria-hidden="true"
                                  className="h-3.5 w-3.5 text-teal-primary"
                                />
                                <span>{formatDateWithDay(reservation.checkInDate)}</span>
                              </p>
                            </div>

                            <ArrowRight
                              aria-hidden="true"
                              className="h-4 w-4 text-pine-muted"
                            />

                            <div>
                              <p className="text-[11px] font-semibold tracking-wider text-pine-muted uppercase">
                                Check-out
                              </p>
                              <p className="mt-0.5 text-sm font-semibold text-pine-dark">
                                {formatDateWithDay(reservation.checkOutDate)}
                              </p>
                            </div>

                            <span
                              aria-hidden="true"
                              className="hidden h-7 w-px bg-border-soft sm:inline-block"
                            />

                            <div>
                              <p className="text-[11px] font-semibold tracking-wider text-pine-muted uppercase">
                                Durasi
                              </p>
                              <p className="mt-0.5 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-hover">
                                <Moon
                                  aria-hidden="true"
                                  className="h-3.5 w-3.5 text-teal-primary"
                                />
                                <span>{nights} Malam</span>
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="pt-1">
                          <p className="text-xs text-pine-muted">Total Pembayaran</p>
                          <p className="text-lg font-bold text-terracotta-accent sm:text-xl">
                            {formatRupiah(reservation.totalPrice)}
                          </p>
                        </div>
                      </div>

                      {/* Kolom Kanan: Lencana Status & Tombol Aksi */}
                      <div className="flex flex-col justify-between gap-3 border-t border-border-soft pt-3.5 sm:flex-row sm:items-center lg:flex-col lg:items-end lg:justify-between lg:border-t-0 lg:pt-0">
                        <span
                          className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${badge.className}`}
                        >
                          <StatusIcon aria-hidden="true" className="h-3.5 w-3.5" />
                          <span>{badge.label}</span>
                        </span>

                        {reservation.status === "PENDING_PAYMENT" ? (
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setCancelReason("");
                                setCancellingTarget(reservation);
                              }}
                              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-white px-3.5 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700"
                            >
                              <XCircle aria-hidden="true" className="h-4 w-4" />
                              <span>Batalkan</span>
                            </button>

                            <Link
                              href={`/reservations/${reservation.id}/payment`}
                              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-terracotta-accent px-4 text-sm font-semibold text-white transition-colors hover:bg-terracotta-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
                            >
                              <CreditCard aria-hidden="true" className="h-4 w-4" />
                              <span>Bayar Sekarang</span>
                            </Link>
                          </div>
                        ) : (
                          <Link
                            href={`/reservations/${reservation.id}/payment`}
                            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-border-soft bg-white/95 px-4 text-sm font-semibold text-pine-dark transition-colors hover:border-teal-primary hover:bg-teal-tint hover:text-teal-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
                          >
                            <FileText
                              aria-hidden="true"
                              className="h-4 w-4 text-teal-primary"
                            />
                            <span>Lihat Invoice &amp; Rincian</span>
                          </Link>
                        )}

                        {reservation.status === "COMPLETED" && (
                          reservation.review ? (
                            <span className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-teal-primary/25 bg-teal-tint px-3.5 text-xs font-semibold text-teal-hover">
                              <Star aria-hidden="true" className="h-4 w-4 fill-amber-500 text-amber-500" />
                              <span>Sudah Diulas ({reservation.review.rating}/5)</span>
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                setReviewTarget({
                                  reservationId: reservation.id,
                                  bookingCode: reservation.bookingCode,
                                  villaName,
                                  villaSlug: reservation.villa?.slug,
                                })
                              }
                              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-teal-primary px-4 text-sm font-semibold text-white hover:bg-teal-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
                            >
                              <Star aria-hidden="true" className="h-4 w-4" />
                              <span>Beri Ulasan</span>
                            </button>
                          )
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal Konfirmasi Batalkan Pembayaran dari Card */}
      {cancellingTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="card-cancel-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-pine-dark/50 p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-border-soft bg-white p-6 shadow-[0_16px_40px_rgba(19,42,46,0.18)]">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-700">
                <XCircle aria-hidden="true" className="h-5 w-5" />
              </div>
              <div>
                <h2
                  id="card-cancel-dialog-title"
                  className="text-lg font-bold text-pine-dark"
                >
                  Batalkan Reservasi &amp; Pembayaran?
                </h2>
                <p className="mt-1 text-sm text-pine-muted">
                  Tagihan{" "}
                  <strong className="font-mono text-pine-dark">
                    {cancellingTarget.bookingCode}
                  </strong>{" "}
                  sebesar{" "}
                  <strong className="text-pine-dark">
                    {formatRupiah(cancellingTarget.totalPrice)}
                  </strong>{" "}
                  akan dibatalkan dan tanggal villa kembali dibuka.
                </p>
              </div>
            </div>

            <div className="mt-4">
              <label
                htmlFor="card-cancel-reason"
                className="block text-xs font-semibold text-pine-dark"
              >
                Alasan Pembatalan (Opsional)
              </label>
              <input
                id="card-cancel-reason"
                type="text"
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="Contoh: Perubahan rencana perjalanan"
                maxLength={255}
                className="mt-1.5 min-h-[44px] w-full rounded-lg border border-border-soft bg-white px-3.5 text-sm text-pine-dark placeholder:text-pine-muted/70 focus:border-teal-primary focus:outline-none"
              />
            </div>

            <div className="mt-6 flex flex-wrap justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setCancellingTarget(null)}
                disabled={cancelPaymentMutation.isPending}
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-border-soft bg-white px-4 text-sm font-semibold text-pine-dark hover:bg-teal-mist disabled:opacity-60"
              >
                Kembali
              </button>
              <button
                type="button"
                onClick={handleConfirmCardCancel}
                disabled={cancelPaymentMutation.isPending}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-red-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-red-800 disabled:opacity-60"
              >
                {cancelPaymentMutation.isPending
                  ? "Membatalkan..."
                  : "Ya, Batalkan Pembayaran"}
              </button>
            </div>
          </div>
        </div>
      )}

      {reviewTarget && (
        <CreateReviewModal
          isOpen={Boolean(reviewTarget)}
          onClose={() => setReviewTarget(null)}
          reservationId={reviewTarget.reservationId}
          bookingCode={reviewTarget.bookingCode}
          villaName={reviewTarget.villaName}
          villaSlug={reviewTarget.villaSlug}
        />
      )}
    </div>
  );
}