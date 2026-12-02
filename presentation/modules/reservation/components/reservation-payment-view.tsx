"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowLeftRight,
  Building2,
  Calendar,
  Clock,
  Copy,
  MapPin,
  RefreshCw,
  Users,
  XCircle,
} from "lucide-react";
import {
  playPaymentFailureSound,
  playPaymentSuccessSound,
  unlockPaymentAudioContext,
} from "@/lib/audio/payment-sound";
import { useToast } from "@/presentation/components/toast-provider";
import {
  useCancelReservationPayment,
  useChangePaymentMethod,
  useReservations,
  useSyncPaymentStatus,
} from "../hooks/use-reservations";
import {
  getPaymentMethodMeta,
  PaymentMethodLogo,
  PaymentMethodSelector,
} from "./payment-method-selector";
import { PaymentOutcomeOverlay } from "./payment-outcome-overlay";
import { ReservationInvoiceCard } from "./reservation-invoice-card";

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
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  });
}

function formatCountdown(remainingMs: number) {
  const totalSeconds = Math.max(0, Math.floor(remainingMs / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    hours: String(hours).padStart(2, "0"),
    minutes: String(minutes).padStart(2, "0"),
    seconds: String(seconds).padStart(2, "0"),
    isUrgent: totalSeconds > 0 && totalSeconds <= 300,
    isExpired: totalSeconds <= 0,
  };
}

export function ReservationPaymentView({
  reservationId,
}: {
  reservationId: string;
}) {
  const toast = useToast();
  const { data: reservations, isLoading, isError, error, refetch } = useReservations();
  const syncPaymentMutation = useSyncPaymentStatus();
  const changeMethodMutation = useChangePaymentMethod();

  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [isChangeMethodOpen, setIsChangeMethodOpen] = useState(false);
  const [selectedNewMethod, setSelectedNewMethod] = useState<string>("");
  const [nowMs, setNowMs] = useState<number | null>(null);
  const [outcomeOverlay, setOutcomeOverlay] = useState<"success" | "failed" | null>(null);
  const [isSoundMuted, setIsSoundMuted] = useState(false);

  // 2. Di dalam komponen ReservationPaymentView, tambahkan mutation & state modal:
  const cancelPaymentMutation = useCancelReservationPayment();
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const isManualCancelRef = useRef(false);

  const previousStatusRef = useRef<string | null>(null);
  const hasPlayedSoundRef = useRef<boolean>(false);

  const reservation = reservations?.find((item) => item.id === reservationId);
  const latestPayment = useMemo(() => {
    if (!reservation?.payments?.length) return undefined;
    return (
      reservation.payments.find((p) => p.status === "PENDING") ||
      reservation.payments.find((p) => p.status === "PAID") ||
      reservation.payments[0]
    );
  }, [reservation]);

  const expiryTimestampMs = useMemo(() => {
    if (!reservation) return null;
    if (latestPayment?.expiresAt) {
      return new Date(latestPayment.expiresAt).getTime();
    }
    return new Date(reservation.createdAt).getTime() + 60 * 60 * 1000;
  }, [reservation, latestPayment]);

  const countdown = useMemo(() => {
    if (!expiryTimestampMs || nowMs === null) return null;
    return formatCountdown(expiryTimestampMs - nowMs);
  }, [expiryTimestampMs, nowMs]);

  const isPaid =
    reservation?.status === "CONFIRMED" ||
    reservation?.status === "CHECKED_IN" ||
    reservation?.status === "COMPLETED" ||
    latestPayment?.status === "PAID";

  const isCancelledOrExpired =
    reservation?.status === "EXPIRED" ||
    reservation?.status === "CANCELLED" ||
    latestPayment?.status === "FAILED";

  useEffect(() => {
    if (!reservation || isPaid || isCancelledOrExpired) return;
    const interval = setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => clearInterval(interval);
  }, [reservation, isPaid, isCancelledOrExpired]);

  useEffect(() => {
    if (!reservation) return;
    const prev = previousStatusRef.current;

    if (prev === "PENDING_PAYMENT" && reservation.status === "CONFIRMED") {
      setOutcomeOverlay("success");
      toast.success(
        "Pembayaran Berhasil Dikonfirmasi",
        `Invoice untuk ${reservation.bookingCode} telah diterbitkan.`
      );
      if (!isSoundMuted && !hasPlayedSoundRef.current) {
        hasPlayedSoundRef.current = true;
        playPaymentSuccessSound();
      }
    } else if (
      prev === "PENDING_PAYMENT" &&
      (reservation.status === "EXPIRED" || reservation.status === "CANCELLED")
    ) {
      // setOutcomeOverlay("failed");
      // toast.error(
      //   "Waktu Pembayaran Berakhir",
      //   "Tagihan kedaluwarsa atau dibatalkan."
      // );
      // if (!isSoundMuted && !hasPlayedSoundRef.current) {
      //   hasPlayedSoundRef.current = true;
      //   playPaymentFailureSound();
      // }
      if (!isManualCancelRef.current) {
        setOutcomeOverlay("failed");
        toast.error(
          "Waktu Pembayaran Berakhir",
          "Tagihan kedaluwarsa atau dibatalkan."
        );
        if (!isSoundMuted && !hasPlayedSoundRef.current) {
          hasPlayedSoundRef.current = true;
          playPaymentFailureSound();
        }
      }
    }

    previousStatusRef.current = reservation.status;
  }, [reservation, isSoundMuted, toast]);

  useEffect(() => {
    if (
      !reservation ||
      !latestPayment ||
      reservation.status !== "PENDING_PAYMENT" ||
      isPaid ||
      isCancelledOrExpired
    ) {
      return;
    }

    const pollInterval = setInterval(() => {
      if (document.visibilityState !== "visible") return;
      if (syncPaymentMutation.isPending || changeMethodMutation.isPending) return;

      syncPaymentMutation.mutate(latestPayment.transactionCode);
    }, 5000);

    return () => clearInterval(pollInterval);
  }, [
    reservation,
    latestPayment,
    isPaid,
    isCancelledOrExpired,
    syncPaymentMutation,
    changeMethodMutation.isPending,
  ]);

  useEffect(() => {
    if (
      countdown?.isExpired &&
      reservation?.status === "PENDING_PAYMENT" &&
      latestPayment &&
      !syncPaymentMutation.isPending
    ) {
      syncPaymentMutation.mutate(latestPayment.transactionCode);
    }
  }, [countdown?.isExpired, reservation?.status, latestPayment, syncPaymentMutation]);

  async function handleCopyText(fieldKey: string, value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(fieldKey);
      toast.success(`${label} Tersalin`, "Silakan tempel pada aplikasi pembayaran Anda.");
      setTimeout(() => setCopiedField(null), 2000);
    } catch {
      toast.error("Gagal Menyalin", "Salin nomor secara manual dari layar.");
    }
  }

  async function handleManualCheckStatus() {
    if (!latestPayment) return;
    unlockPaymentAudioContext();

    try {
      const updated = await syncPaymentMutation.mutateAsync(latestPayment.transactionCode);
      if (updated.status === "PENDING_PAYMENT") {
        toast.info(
          "Menunggu Pembayaran",
          "Transaksi belum dibayar di Midtrans Sandbox. Silakan selesaikan pembayaran."
        );
      }
    } catch (err) {
      toast.error(
        "Gagal Memeriksa Status",
        err instanceof Error ? err.message : "Terjadi kendala saat menghubungi Midtrans."
      );
    }
  }

  async function handleConfirmCancelPayment() {
    if (!reservation) return;
    isManualCancelRef.current = true;

    try {
      await cancelPaymentMutation.mutateAsync({
        reservationId: reservation.id,
        reason: cancelReason,
      });
      setIsCancelModalOpen(false);
      setCancelReason("");
      toast.info(
        "Pembayaran Dibatalkan",
        `Reservasi ${reservation.bookingCode} dibatalkan dan tanggal villa telah dibuka kembali.`
      );
    } catch (err) {
      isManualCancelRef.current = false;
      toast.error(
        "Gagal Membatalkan Pembayaran",
        err instanceof Error ? err.message : "Terjadi kendala saat membatalkan tagihan."
      );
    }
  }

  async function handleSwitchMethod() {
    if (!reservation || !selectedNewMethod) return;
    unlockPaymentAudioContext();

    try {
      const updated = await changeMethodMutation.mutateAsync({
        reservationId: reservation.id,
        paymentMethod: selectedNewMethod,
      });
      const nextPay = updated.payments?.[0];
      const nextMeta = getPaymentMethodMeta(nextPay?.paymentMethod || selectedNewMethod);
      setIsChangeMethodOpen(false);
      setSelectedNewMethod("");
      toast.success(
        "Metode Pembayaran Diperbarui",
        `Tagihan baru menggunakan ${nextMeta.label} siap dibayar.`
      );
    } catch (err) {
      toast.error(
        "Gagal Mengganti Metode",
        err instanceof Error ? err.message : "Tidak dapat mengubah metode pembayaran."
      );
    }
  }

  if (isLoading) {
    return (
      <div className="app-container py-10" aria-busy="true">
        <div className="mx-auto max-w-3xl space-y-4">
          <div className="h-8 w-64 animate-pulse rounded bg-teal-tint" />
          <div className="h-96 animate-pulse rounded-2xl bg-white" />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="app-container py-12">
        <div className="mx-auto max-w-xl rounded-2xl border border-red-200 bg-white p-8 text-center">
          <AlertCircle aria-hidden="true" className="mx-auto h-10 w-10 text-red-700" />
          <h1 className="mt-3 text-xl font-bold text-pine-dark">
            Gagal Memuat Tagihan Reservasi
          </h1>
          <p className="mt-2 text-sm text-pine-muted">
            {error instanceof Error ? error.message : "Terjadi kesalahan jaringan."}
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-teal-primary px-5 text-sm font-semibold text-white hover:bg-teal-hover"
          >
            Muat Ulang
          </button>
        </div>
      </div>
    );
  }

  if (!reservation) {
    return (
      <div className="app-container py-12">
        <div className="mx-auto max-w-xl rounded-2xl border border-border-soft bg-white p-8 text-center">
          <AlertCircle aria-hidden="true" className="mx-auto h-10 w-10 text-terracotta-accent" />
          <h1 className="mt-3 text-xl font-bold text-pine-dark">
            Reservasi Tidak Ditemukan
          </h1>
          <p className="mt-2 text-sm text-pine-muted">
            Kode reservasi tidak tersedia pada akun Anda.
          </p>
          <Link
            href="/reservations"
            className="mt-6 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-teal-primary px-5 text-sm font-semibold text-white hover:bg-teal-hover"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            <span>Lihat Daftar Reservasi</span>
          </Link>
        </div>
      </div>
    );
  }

  const activeMethodMeta = getPaymentMethodMeta(
    latestPayment?.paymentMethod || latestPayment?.bankCode
  );

  return (
    <div className="app-container py-8 sm:py-10">
      {outcomeOverlay && (
        <PaymentOutcomeOverlay
          outcome={outcomeOverlay}
          bookingCode={reservation.bookingCode}
          amountFormatted={formatRupiah(reservation.totalPrice)}
          methodLabel={activeMethodMeta.label}
          isMuted={isSoundMuted}
          onToggleMute={() => setIsSoundMuted((prev) => !prev)}
          onClose={() => setOutcomeOverlay(null)}
        />
      )}

      <div className="mx-auto max-w-3xl space-y-6">
        <Link
          href="/reservations"
          className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-teal-hover hover:text-teal-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary print:hidden"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          <span>Kembali ke Daftar Reservasi Saya</span>
        </Link>

        {/* TAMPILAN 1: INVOICE PEMBAYARAN RESMI SAAT SUDAH LUNAS */}
        {isPaid ? (
          <ReservationInvoiceCard
            reservation={reservation}
            payment={latestPayment}
            onReplayConfirmation={() => {
              playPaymentSuccessSound();
              setOutcomeOverlay("success");
            }}
          />
        ) : (
          /* TAMPILAN 2: HALAMAN INSTRUKSI PEMBAYARAN / KEDALUWARSA */
          <div className="rounded-2xl border border-white/90 bg-white p-6 ring-1 ring-border-soft/80 shadow-[0_12px_36px_rgba(19,42,46,0.08)] sm:p-8">
            {/* Header Status & Countdown */}
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border-soft pb-6">
              <div>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${isCancelledOrExpired
                    ? "bg-red-50 text-red-700"
                    : "bg-amber-50 text-amber-800"
                    }`}
                >
                  {isCancelledOrExpired ? (
                    <>
                      <XCircle aria-hidden="true" className="h-4 w-4 text-red-700" />
                      <span>Tagihan Kedaluwarsa / Dibatalkan</span>
                    </>
                  ) : (
                    <>
                      <Clock aria-hidden="true" className="h-4 w-4 text-amber-700" />
                      <span>Menunggu Pembayaran</span>
                    </>
                  )}
                </span>

                <h1 className="mt-3 text-2xl font-bold text-pine-dark">
                  Kode Booking: {reservation.bookingCode}
                </h1>

                {expiryTimestampMs && !isCancelledOrExpired && (
                  <p className="mt-1 text-sm text-pine-muted">
                    Batas akhir bayar:{" "}
                    <strong className="font-semibold text-pine-dark">
                      {formatDateTimeWIB(new Date(expiryTimestampMs))} WIB
                    </strong>
                  </p>
                )}
              </div>

              {countdown && !isCancelledOrExpired ? (
                <div
                  aria-label="Sisa waktu pembayaran"
                  className={`rounded-xl border px-4 py-3 text-right ${countdown.isUrgent
                    ? "border-red-200 bg-red-50"
                    : "border-teal-primary/25 bg-teal-mist/70"
                    }`}
                >
                  <p className="text-xs font-semibold uppercase tracking-wide text-pine-muted">
                    Sisa Waktu Bayar
                  </p>
                  <p
                    className={`mt-1 font-mono text-xl font-bold tabular-nums ${countdown.isUrgent ? "text-red-700" : "text-teal-primary"
                      }`}
                  >
                    {countdown.hours} : {countdown.minutes} : {countdown.seconds}
                  </p>
                </div>
              ) : (
                <div className="text-left sm:text-right">
                  <p className="text-xs font-semibold uppercase tracking-wide text-pine-muted">
                    Total Tagihan
                  </p>
                  <p className="mt-1 text-2xl font-bold text-terracotta-accent">
                    {formatRupiah(reservation.totalPrice)}
                  </p>
                </div>
              )}
            </div>

            {/* Ringkasan Properti Villa */}
            {reservation.villa && (
              <div className="flex items-center gap-4 border-b border-border-soft py-4">
                {reservation.villa.thumbnailUrl ? (
                  <img
                    src={reservation.villa.thumbnailUrl}
                    alt={reservation.villa.name}
                    width={72}
                    height={56}
                    className="h-14 w-18 shrink-0 rounded-lg object-cover"
                  />
                ) : (
                  <div className="flex h-14 w-18 shrink-0 items-center justify-center rounded-lg bg-teal-mist text-teal-primary">
                    <Building2 aria-hidden="true" className="h-5 w-5" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <h2 className="truncate text-base font-bold text-pine-dark">
                    {reservation.villa.name}
                  </h2>
                  <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-pine-muted">
                    <MapPin aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-teal-primary" />
                    <span>{reservation.villa.address}</span>
                  </p>
                </div>
              </div>
            )}

            {/* Instruksi Pembayaran + Ganti Metode Pembayaran 2 Section */}
            {!isCancelledOrExpired && latestPayment && (
              <div className="border-b border-border-soft py-6">
                <div className="rounded-xl border border-teal-primary/25 bg-teal-mist/60 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <PaymentMethodLogo methodId={activeMethodMeta.id} className="h-10 w-16" />
                      <div>
                        <p className="font-mono text-xs font-semibold uppercase tracking-wider text-teal-hover">
                          {activeMethodMeta.shortTag}
                        </p>
                        <h2 className="mt-0.5 text-base font-bold text-pine-dark">
                          {activeMethodMeta.label}
                        </h2>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedNewMethod(latestPayment.paymentMethod);
                        setIsChangeMethodOpen((prev) => !prev);
                      }}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-teal-primary bg-white px-3.5 text-xs font-semibold text-teal-primary transition-colors hover:bg-teal-tint focus-visible:outline-2 focus-visible:outline-teal-primary"
                    >
                      <ArrowLeftRight aria-hidden="true" className="h-4 w-4" />
                      <span>
                        {isChangeMethodOpen ? "Batal Ganti Metode" : "Ganti Metode Pembayaran"}
                      </span>
                    </button>
                  </div>

                  {/* Panel Ganti Metode Pembayaran (Terbagi 2 Section: VA & QRIS) */}
                  {isChangeMethodOpen && (
                    <div className="mt-4 rounded-xl border border-border-soft bg-white p-4">
                      <p className="mb-3 text-xs font-semibold text-pine-dark">
                        Pilih kanal pembayaran baru (tagihan lama akan dibatalkan otomatis):
                      </p>

                      <div role="radiogroup" aria-label="Pilih metode pembayaran baru">
                        <PaymentMethodSelector
                          selectedMethod={selectedNewMethod}
                          onSelectMethod={(id) => setSelectedNewMethod(id)}
                          activeMethodId={latestPayment.paymentMethod}
                          compact
                        />
                      </div>

                      <div className="mt-4 flex flex-wrap justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setIsChangeMethodOpen(false)}
                          className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-border-soft px-4 text-xs font-semibold text-pine-muted hover:bg-teal-mist"
                        >
                          Batal
                        </button>
                        <button
                          type="button"
                          disabled={
                            changeMethodMutation.isPending ||
                            !selectedNewMethod ||
                            selectedNewMethod === latestPayment.paymentMethod
                          }
                          onClick={handleSwitchMethod}
                          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-teal-primary px-4 text-xs font-semibold text-white transition-colors hover:bg-teal-hover disabled:opacity-50"
                        >
                          <RefreshCw
                            aria-hidden="true"
                            className={`h-3.5 w-3.5 ${changeMethodMutation.isPending ? "animate-spin" : ""
                              }`}
                          />
                          <span>
                            {changeMethodMutation.isPending
                              ? "Memperbarui Metode..."
                              : "Terapkan Metode Baru"}
                          </span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Virtual Account */}
                  {latestPayment.vaNumber && (
                    <div className="mt-4 rounded-xl border border-border-soft bg-white p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs font-semibold uppercase tracking-wide text-pine-muted">
                          Nomor Virtual Account ({latestPayment.bankCode})
                        </p>
                        <span className="font-mono text-xs text-pine-muted">
                          Order ID: {latestPayment.transactionCode}
                        </span>
                      </div>
                      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                        <span className="font-mono text-xl font-bold tracking-wider text-pine-dark sm:text-2xl">
                          {latestPayment.vaNumber}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyText("va", latestPayment.vaNumber!, "Nomor Virtual Account")
                          }
                          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-teal-primary bg-teal-tint px-4 text-xs font-semibold text-teal-hover hover:bg-teal-primary hover:text-white"
                        >
                          <Copy aria-hidden="true" className="h-4 w-4" />
                          <span>{copiedField === "va" ? "Nomor VA Tersalin" : "Salin Nomor VA"}</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Mandiri Bill Payment */}
                  {latestPayment.billerCode && latestPayment.billKey && (
                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="rounded-xl border border-border-soft bg-white p-4">
                        <p className="text-xs font-semibold uppercase tracking-wide text-pine-muted">
                          Kode Perusahaan (Biller Code)
                        </p>
                        <div className="mt-2 flex items-center justify-between gap-2">
                          <span className="font-mono text-lg font-bold text-pine-dark">
                            {latestPayment.billerCode}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopyText("biller", latestPayment.billerCode!, "Biller Code")
                            }
                            className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-border-soft px-3 text-xs font-semibold text-pine-dark hover:bg-teal-mist"
                          >
                            <Copy aria-hidden="true" className="h-3.5 w-3.5" />
                            <span>{copiedField === "biller" ? "Tersalin" : "Salin"}</span>
                          </button>
                        </div>
                      </div>

                      <div className="rounded-xl border border-border-soft bg-white p-4">
                        <p className="text-xs font-semibold uppercase tracking-wide text-pine-muted">
                          Kode Pembayaran (Bill Key)
                        </p>
                        <div className="mt-2 flex items-center justify-between gap-2">
                          <span className="font-mono text-lg font-bold text-pine-dark">
                            {latestPayment.billKey}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopyText("billkey", latestPayment.billKey!, "Bill Key")
                            }
                            className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-border-soft px-3 text-xs font-semibold text-pine-dark hover:bg-teal-mist"
                          >
                            <Copy aria-hidden="true" className="h-3.5 w-3.5" />
                            <span>{copiedField === "billkey" ? "Tersalin" : "Salin"}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* QRIS */}
                  {latestPayment.qrCodeUrl && (
                    <div className="mt-4 flex flex-col items-center rounded-xl border border-border-soft bg-white p-5 text-center">
                      <p className="text-xs font-semibold uppercase tracking-wide text-pine-muted">
                        Pindai Kode QRIS Berikut
                      </p>
                      <div className="mt-3 rounded-xl border border-border-soft bg-white p-3">
                        <img
                          src={latestPayment.qrCodeUrl}
                          alt={`Kode QRIS untuk pembayaran ${reservation.bookingCode}`}
                          width={220}
                          height={220}
                          className="h-[220px] w-[220px] object-contain"
                        />
                      </div>
                      <p className="mt-3 max-w-md text-xs text-pine-muted">
                        Halaman ini memeriksa status pembayaran secara otomatis setiap 5 detik setelah kode dipindai.
                      </p>
                    </div>
                  )}

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border-soft bg-white/85 px-4 py-3 text-xs text-pine-muted">
                    <span>
                      Status pembayaran dipantau otomatis setiap 5 detik.
                    </span>
                    <a
                      href="https://simulator.sandbox.midtrans.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center font-semibold text-teal-hover underline hover:text-teal-primary"
                    >
                      Buka Midtrans Sandbox Simulator
                    </a>
                  </div>
                </div>
              </div>
            )}

            {/* Rincian Jadwal & Nominal Tagihan */}
            <div className="grid grid-cols-1 gap-4 border-b border-border-soft py-6 sm:grid-cols-12">
              <div className="rounded-xl border border-border-soft bg-white p-4 sm:col-span-5">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-pine-muted">
                  <Calendar aria-hidden="true" className="h-4 w-4 text-teal-primary" />
                  <span>Jadwal Menginap</span>
                </p>
                <p className="mt-1.5 text-sm font-bold text-pine-dark">
                  {formatDateID(reservation.checkInDate)} s/d{" "}
                  {formatDateID(reservation.checkOutDate)}
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-pine-muted">
                  <Users aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>{reservation.guestCount} Tamu</span>
                </p>
              </div>

              <div className="rounded-xl border border-teal-primary/20 bg-teal-mist/65 p-4 sm:col-span-7">
                <p className="text-xs font-semibold uppercase tracking-wide text-teal-hover">
                  Ringkasan Nominal Pembayaran
                </p>
                <div className="mt-2 space-y-1 text-xs text-pine-muted">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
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
                  <div className="flex justify-between border-t border-border-soft pt-1.5 text-base font-bold text-pine-dark">
                    <span>Total Tagihan</span>
                    <span className="text-terracotta-accent">
                      {formatRupiah(reservation.totalPrice)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {isCancelledOrExpired ? (
              <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-800">
                <p className="font-bold">Waktu Pembayaran Berakhir</p>
                <p className="mt-1">
                  Tagihan ini telah melewati batas waktu pembayaran atau dibatalkan, sehingga tanggal villa kembali tersedia.
                </p>
              </div>
            ) : (
              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setIsCancelModalOpen(true)}
                  disabled={
                    syncPaymentMutation.isPending || cancelPaymentMutation.isPending
                  }
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-5 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 disabled:opacity-60 sm:w-auto"
                >
                  <XCircle aria-hidden="true" className="h-4 w-4" />
                  <span>Batalkan Pembayaran</span>
                </button>

                <button
                  type="button"
                  onClick={handleManualCheckStatus}
                  disabled={syncPaymentMutation.isPending}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-teal-primary px-5 text-sm font-semibold text-white transition-colors hover:bg-teal-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary disabled:opacity-60"
                >
                  <RefreshCw
                    aria-hidden="true"
                    className={`h-4 w-4 ${syncPaymentMutation.isPending ? "animate-spin" : ""}`}
                  />
                  <span>
                    {syncPaymentMutation.isPending
                      ? "Memeriksa Status di Midtrans..."
                      : "Cek Status Pembayaran Sekarang"}
                  </span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {isCancelModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cancel-payment-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-pine-dark/50 p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-border-soft bg-white p-6 shadow-[0_16px_40px_rgba(19,42,46,0.18)]">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-700">
                <XCircle aria-hidden="true" className="h-5 w-5" />
              </div>
              <div>
                <h2
                  id="cancel-payment-dialog-title"
                  className="text-lg font-bold text-pine-dark"
                >
                  Batalkan Pembayaran?
                </h2>
                <p className="mt-1 text-sm text-pine-muted">
                  Tagihan untuk kode booking{" "}
                  <strong className="font-mono text-pine-dark">
                    {reservation.bookingCode}
                  </strong>{" "}
                  akan dibatalkan dan jadwal menginap akan kembali tersedia untuk tamu lain.
                </p>
              </div>
            </div>

            <div className="mt-4">
              <label
                htmlFor="payment-cancel-reason"
                className="block text-xs font-semibold text-pine-dark"
              >
                Alasan Pembatalan (Opsional)
              </label>
              <input
                id="payment-cancel-reason"
                type="text"
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="Contoh: Ingin mengubah tanggal menginap"
                maxLength={255}
                className="mt-1.5 min-h-[44px] w-full rounded-lg border border-border-soft bg-white px-3.5 text-sm text-pine-dark placeholder:text-pine-muted/70 focus:border-teal-primary focus:outline-none"
              />
            </div>

            <div className="mt-6 flex flex-wrap justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setIsCancelModalOpen(false)}
                disabled={cancelPaymentMutation.isPending}
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-border-soft bg-white px-4 text-sm font-semibold text-pine-dark hover:bg-teal-mist disabled:opacity-60"
              >
                Kembali
              </button>
              <button
                type="button"
                onClick={handleConfirmCancelPayment}
                disabled={cancelPaymentMutation.isPending}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-red-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-red-800 disabled:opacity-60"
              >
                {cancelPaymentMutation.isPending ? "Membatalkan..." : "Ya, Batalkan Pembayaran"}
              </button>
            </div>
          </div>
        </div>
      )}  
    </div>
  );
}