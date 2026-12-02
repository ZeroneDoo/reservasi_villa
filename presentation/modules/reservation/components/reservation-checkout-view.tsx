"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { useQuery } from "@tanstack/react-query";
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  CreditCard,
  MapPin,
  ShieldCheck,
  Tag,
  Users,
} from "lucide-react";
import { VillaEntity } from "@/data/models/villa.model";
import { unlockPaymentAudioContext } from "@/lib/audio/payment-sound";
import { useToast } from "@/presentation/components/toast-provider";
import { useCreateReservation } from "../hooks/use-reservations";
import {
  PaymentMethodId,
  PaymentMethodSelector,
} from "./payment-method-selector";

interface CheckoutOfferDetail {
  id: string;
  conversationId: string;
  villaId: string;
  offeredPrice: number;
  notes: string | null;
  status: "PENDING" | "ACCEPTED" | "REJECTED" | "EXPIRED" | string;
  expiresAt: string;
  isUsed: boolean;
}

function formatRupiah(amount: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatExpiryDate(dateInput: string) {
  return new Date(dateInput).toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getDefaultDates() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const nextTwoDays = new Date();
  nextTwoDays.setDate(nextTwoDays.getDate() + 3);

  return {
    checkIn: tomorrow.toISOString().slice(0, 10),
    checkOut: nextTwoDays.toISOString().slice(0, 10),
  };
}

export function ReservationCheckoutView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, status: authStatus } = useSession();
  const toast = useToast();

  const villaSlug = searchParams.get("villaSlug") || "";
  const offerId = searchParams.get("offerId") || undefined;
  const defaults = useMemo(() => getDefaultDates(), []);

  const [checkInDate, setCheckInDate] = useState(
    searchParams.get("checkIn") || defaults.checkIn
  );
  const [checkOutDate, setCheckOutDate] = useState(
    searchParams.get("checkOut") || defaults.checkOut
  );
  const [guestCount, setGuestCount] = useState<number>(() => {
    const raw = Number(searchParams.get("guests"));
    return Number.isFinite(raw) && raw > 0 ? raw : 2;
  });
  const [voucherCode, setVoucherCode] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>("VA_BCA");
  const [formError, setFormError] = useState<string | null>(null);

  const {
    data: villa,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery<VillaEntity>({
    queryKey: ["villa-checkout-detail", villaSlug],
    enabled: Boolean(villaSlug),
    queryFn: async () => {
      const res = await fetch(`/api/villas/${encodeURIComponent(villaSlug)}`);
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || "Gagal memuat detail properti.");
      }
      return json.data;
    },
  });

  const {
    data: offerData,
    isLoading: isOfferLoading,
    isError: isOfferError,
    error: offerError,
  } = useQuery<CheckoutOfferDetail>({
    queryKey: ["checkout-price-offer", offerId],
    enabled: Boolean(offerId) && authStatus === "authenticated",
    queryFn: async () => {
      const res = await fetch(`/api/offers/${encodeURIComponent(offerId!)}`);
      const json = await res.json();
      if (!res.ok) {
        throw new Error(
          json?.error?.message ||
            json?.message ||
            "Gagal memuat detail penawaran harga."
        );
      }
      return json.data;
    },
  });

  useEffect(() => {
    if (offerId && voucherCode) {
      setVoucherCode("");
    }
  }, [offerId, voucherCode]);

  useEffect(() => {
    if (villa && guestCount > villa.guestCapacity) {
      setGuestCount(villa.guestCapacity);
    }
  }, [villa, guestCount]);

  const createReservationMutation = useCreateReservation();

  const offerValidation = useMemo(() => {
    if (!offerId) {
      return { isValid: false, activeOffer: null as CheckoutOfferDetail | null, reason: null as string | null };
    }
    if (authStatus !== "authenticated") {
      return { isValid: false, activeOffer: null, reason: null };
    }
    if (isOfferLoading || !villa) {
      return { isValid: false, activeOffer: null, reason: null };
    }
    if (isOfferError || !offerData) {
      return {
        isValid: false,
        activeOffer: null,
        reason:
          offerError instanceof Error
            ? offerError.message
            : "Penawaran harga tidak ditemukan.",
      };
    }
    if (offerData.villaId !== villa.id) {
      return {
        isValid: false,
        activeOffer: null,
        reason: "Penawaran harga ini tidak berlaku untuk properti villa yang dipilih.",
      };
    }
    if (offerData.isUsed) {
      return {
        isValid: false,
        activeOffer: null,
        reason: "Penawaran harga ini sudah pernah digunakan pada reservasi lain.",
      };
    }
    if (offerData.status !== "ACCEPTED") {
      return {
        isValid: false,
        activeOffer: null,
        reason: "Penawaran harga belum disetujui atau sudah dibatalkan.",
      };
    }
    if (new Date(offerData.expiresAt).getTime() <= Date.now()) {
      return {
        isValid: false,
        activeOffer: null,
        reason: "Masa berlaku penawaran harga negosiasi telah berakhir.",
      };
    }

    return { isValid: true, activeOffer: offerData, reason: null };
  }, [offerId, authStatus, isOfferLoading, villa, isOfferError, offerData, offerError]);

  const nights = useMemo(() => {
    if (!checkInDate || !checkOutDate) return 0;
    const start = new Date(`${checkInDate}T00:00:00.000Z`);
    const end = new Date(`${checkOutDate}T00:00:00.000Z`);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 0;
    const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
  }, [checkInDate, checkOutDate]);

  const activeOffer = offerValidation.activeOffer;
  const effectivePricePerNight = activeOffer
    ? activeOffer.offeredPrice
    : villa
    ? villa.pricePerNight
    : 0;
  const regularSubtotal = villa ? villa.pricePerNight * nights : 0;
  const estimatedSubtotal = effectivePricePerNight * nights;
  const negotiationSavings =
    activeOffer && villa
      ? Math.max(0, (villa.pricePerNight - activeOffer.offeredPrice) * nights)
      : 0;

  const thumbnailPhoto =
    villa?.photos.find((p) => p.isThumbnail)?.photoUrl || villa?.photos[0]?.photoUrl;

  function handleContinueWithoutOffer() {
    const nextParams = new URLSearchParams(searchParams.toString());
    nextParams.delete("offerId");
    router.replace(`/reservations/checkout?${nextParams.toString()}`);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    unlockPaymentAudioContext();

    if (authStatus !== "authenticated") {
      const callback = encodeURIComponent(
        `/reservations/checkout?${searchParams.toString()}`
      );
      router.push(`/login?callbackUrl=${callback}`);
      return;
    }

    if (!villa) return;

    if (offerId && !offerValidation.isValid) {
      setFormError(
        offerValidation.reason ||
          "Penawaran harga negosiasi tidak valid. Silakan lanjutkan dengan tarif reguler."
      );
      return;
    }

    if (nights < 1) {
      setFormError("Tanggal check-out harus minimal 1 malam setelah tanggal check-in.");
      return;
    }

    if (guestCount < 1 || guestCount > villa.guestCapacity) {
      setFormError(
        `Jumlah tamu harus antara 1 hingga ${villa.guestCapacity} orang.`
      );
      return;
    }

    try {
      const created = await createReservationMutation.mutateAsync({
        villaId: villa.id,
        checkInDate,
        checkOutDate,
        guestCount,
        offerId: activeOffer ? activeOffer.id : undefined,
        voucherCode:
          !offerId && voucherCode.trim()
            ? voucherCode.trim().toUpperCase()
            : undefined,
        paymentMethod,
      });

      toast.success(
        "Tagihan Pembayaran Dibuat",
        `Kode booking ${created.bookingCode} siap diselesaikan.`
      );
      router.push(`/reservations/${created.id}/payment`);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Terjadi kendala saat memproses reservasi.";
      setFormError(message);
      toast.error("Gagal Membuat Reservasi", message);
    }
  }

  if (authStatus === "authenticated" && session?.user?.role === "OWNER") {
    return (
      <div className="app-container py-12">
        <div className="mx-auto max-w-xl rounded-2xl border border-border-soft bg-white p-8 text-center">
          <AlertCircle aria-hidden="true" className="mx-auto h-10 w-10 text-terracotta-accent" />
          <h1 className="mt-3 text-xl font-bold text-pine-dark">
            Akses Reservasi Dibatasi untuk Pemilik Villa
          </h1>
          <p className="mt-2 text-sm text-pine-muted">
            Akun Pemilik Villa hanya dapat melihat katalog umum dan tidak dapat melakukan pemesanan properti.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/owner"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-teal-primary px-5 text-sm font-semibold text-white hover:bg-teal-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
            >
              Kembali ke Dashboard
            </Link>
            <Link
              href="/villas"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-border-soft bg-white px-5 text-sm font-semibold text-pine-dark hover:bg-teal-mist focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
            >
              Ke Katalog Villa
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!villaSlug) {
    return (
      <div className="app-container py-12">
        <div className="mx-auto max-w-xl rounded-2xl border border-border-soft bg-white p-8 text-center">
          <AlertCircle aria-hidden="true" className="mx-auto h-10 w-10 text-terracotta-accent" />
          <h1 className="mt-3 text-xl font-bold text-pine-dark">
            Properti Belum Dipilih
          </h1>
          <p className="mt-2 text-sm text-pine-muted">
            Silakan pilih villa dari katalog terlebih dahulu untuk memulai proses reservasi.
          </p>
          <Link
            href="/villas"
            className="mt-6 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-teal-primary px-5 text-sm font-semibold text-white hover:bg-teal-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            <span>Kembali ke Katalog Villa</span>
          </Link>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="app-container py-8" aria-busy="true">
        <div className="h-6 w-48 animate-pulse rounded bg-teal-tint" />
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="h-96 animate-pulse rounded-2xl bg-white lg:col-span-7" />
          <div className="h-80 animate-pulse rounded-2xl bg-white lg:col-span-5" />
        </div>
      </div>
    );
  }

  if (isError || !villa) {
    return (
      <div className="app-container py-12">
        <div className="mx-auto max-w-xl rounded-2xl border border-red-200 bg-white p-8 text-center">
          <AlertCircle aria-hidden="true" className="mx-auto h-10 w-10 text-red-700" />
          <h1 className="mt-3 text-xl font-bold text-pine-dark">
            Gagal Memuat Data Checkout
          </h1>
          <p className="mt-2 text-sm text-pine-muted">
            {error instanceof Error ? error.message : "Data villa tidak ditemukan."}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => refetch()}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-teal-primary px-5 text-sm font-semibold text-white hover:bg-teal-hover"
            >
              Coba Lagi
            </button>
            <Link
              href="/villas"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-border-soft bg-white px-5 text-sm font-semibold text-pine-dark hover:bg-teal-mist"
            >
              Ke Katalog Villa
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-12">
      <div
        className="border-b border-border-soft py-6"
        style={{
          backgroundImage:
            "radial-gradient(circle at 12% 20%, rgba(15, 118, 110, 0.12), transparent 42%), radial-gradient(circle at 88% 15%, rgba(184, 74, 39, 0.08), transparent 38%)",
        }}
      >
        <div className="app-container">
          <Link
            href={`/villas/${villa.slug}`}
            className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-teal-hover hover:text-teal-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            <span>Kembali ke Detail {villa.name}</span>
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-pine-dark sm:text-3xl">
            Konfirmasi &amp; Checkout Reservasi
          </h1>
          <p className="mt-1 text-sm text-pine-muted">
            {offerId
              ? "Pilih tanggal menginap dan metode pembayaran untuk mengunci harga negosiasi Anda."
              : "Periksa jadwal menginap, masukkan kode voucher bila tersedia, dan pilih metode pembayaran."}
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="app-container mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12"
      >
        <div className="space-y-6 lg:col-span-7">
          {formError && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
            >
              <AlertCircle aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-red-700" />
              <div>
                <p className="font-semibold">Reservasi Belum Dapat Diproses</p>
                <p className="mt-0.5">{formError}</p>
              </div>
            </div>
          )}

          {offerId && isOfferLoading && authStatus === "authenticated" && (
            <div
              aria-busy="true"
              className="h-20 animate-pulse rounded-xl border border-border-soft bg-teal-tint/60"
            />
          )}

          {offerId && offerValidation.reason && (
            <div
              role="alert"
              className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900"
            >
              <div className="flex items-start gap-3">
                <AlertCircle aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
                <div className="flex-1">
                  <p className="font-semibold">Penawaran Harga Nego Tidak Dapat Digunakan</p>
                  <p className="mt-0.5">{offerValidation.reason}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleContinueWithoutOffer}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-pine-dark px-4 text-xs font-semibold text-white hover:bg-pine-dark/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
                    >
                      Lanjutkan dengan Tarif Reguler
                    </button>
                    <Link
                      href="/conversations"
                      className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-amber-300 bg-white px-4 text-xs font-semibold text-amber-900 hover:bg-amber-100/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
                    >
                      Kembali ke Ruang Negosiasi
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          )}

          {offerId && activeOffer && (
            <div className="flex items-start gap-3 rounded-xl border border-teal-primary/35 bg-teal-tint p-4 text-sm text-teal-hover">
              <CheckCircle2 aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-teal-primary" />
              <div className="space-y-1">
                <p className="font-bold text-pine-dark">
                  Tarif Kesepakatan Negosiasi Terpasang ({formatRupiah(activeOffer.offeredPrice)} / malam)
                </p>
                <p className="text-xs text-pine-dark/90">
                  Berlaku hingga {formatExpiryDate(activeOffer.expiresAt)}. Kode promo/voucher dinonaktifkan otomatis untuk transaksi harga khusus ini.
                </p>
                {activeOffer.notes && (
                  <p className="text-xs font-medium text-teal-hover">
                    Catatan pemilik: {activeOffer.notes}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Bagian 1: Jadwal & Jumlah Tamu */}
          <section className="rounded-xl border border-border-soft bg-white p-6 shadow-[0_1px_3px_rgba(19,42,46,0.06)]">
            <h2 className="flex items-center gap-2 text-lg font-bold text-pine-dark">
              <Calendar aria-hidden="true" className="h-5 w-5 text-teal-primary" />
              <span>Jadwal Menginap &amp; Tamu</span>
            </h2>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="checkout-checkin"
                  className="block text-xs font-semibold uppercase tracking-wide text-pine-muted"
                >
                  Tanggal Check-in
                </label>
                <input
                  id="checkout-checkin"
                  type="date"
                  required
                  value={checkInDate}
                  min={defaults.checkIn}
                  onChange={(e) => setCheckInDate(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-border-soft bg-white px-3 text-sm text-pine-dark focus:border-teal-primary focus:bg-teal-mist/35 focus:ring-2 focus:ring-teal-primary focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-checkout"
                  className="block text-xs font-semibold uppercase tracking-wide text-pine-muted"
                >
                  Tanggal Check-out
                </label>
                <input
                  id="checkout-checkout"
                  type="date"
                  required
                  value={checkOutDate}
                  min={checkInDate || defaults.checkIn}
                  onChange={(e) => setCheckOutDate(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-border-soft bg-white px-3 text-sm text-pine-dark focus:border-teal-primary focus:bg-teal-mist/35 focus:ring-2 focus:ring-teal-primary focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-guests"
                  className="block text-xs font-semibold uppercase tracking-wide text-pine-muted"
                >
                  Jumlah Tamu (Maks. {villa.guestCapacity})
                </label>
                <div className="relative mt-1.5">
                  <Users
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-pine-muted"
                  />
                  <input
                    id="checkout-guests"
                    type="number"
                    required
                    min={1}
                    max={villa.guestCapacity}
                    value={guestCount}
                    onChange={(e) => setGuestCount(Number(e.target.value))}
                    className="min-h-[44px] w-full rounded-lg border border-border-soft bg-white pr-3 pl-9 text-sm text-pine-dark focus:border-teal-primary focus:bg-teal-mist/35 focus:ring-2 focus:ring-teal-primary focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Bagian 2: Kode Voucher (Dihilangkan saat checkout dari kartu negosiasi) */}
          {!offerId && (
            <section className="rounded-xl border border-border-soft bg-white p-6 shadow-[0_1px_3px_rgba(19,42,46,0.06)]">
              <h2 className="flex items-center gap-2 text-lg font-bold text-pine-dark">
                <Tag aria-hidden="true" className="h-5 w-5 text-teal-primary" />
                <span>Kode Promo / Voucher (Opsional)</span>
              </h2>
              <p className="mt-1 text-xs text-pine-muted">
                Masukkan kode voucher publik maupun voucher privat yang diberikan pemilik villa.
              </p>
              <div className="mt-3">
                <label htmlFor="checkout-voucher" className="sr-only">
                  Kode Voucher
                </label>
                <input
                  id="checkout-voucher"
                  type="text"
                  placeholder="Contoh: HEMATVILLA50"
                  value={voucherCode}
                  onChange={(e) => setVoucherCode(e.target.value.toUpperCase())}
                  className="min-h-[44px] w-full rounded-lg border border-border-soft bg-white px-3.5 text-sm font-medium uppercase tracking-wider text-pine-dark placeholder:font-normal placeholder:normal-case placeholder:tracking-normal placeholder:text-pine-muted/70 focus:border-teal-primary focus:bg-teal-mist/35 focus:ring-2 focus:ring-teal-primary focus:outline-none"
                />
              </div>
            </section>
          )}

          {/* Bagian 3: Metode Pembayaran Terbagi 2 Section (VA & QRIS) + Logo */}
          <section className="rounded-xl border border-border-soft bg-white p-6 shadow-[0_1px_3px_rgba(19,42,46,0.06)]">
            <div className="mb-4">
              <h2 className="flex items-center gap-2 text-lg font-bold text-pine-dark">
                <CreditCard aria-hidden="true" className="h-5 w-5 text-teal-primary" />
                <span>Metode Pembayaran</span>
              </h2>
              <p className="mt-1 text-xs text-pine-muted">
                Pilih pembayaran melalui Transfer Virtual Account bank atau pindai QRIS instan.
              </p>
            </div>

            <div role="radiogroup" aria-label="Pilih metode pembayaran">
              <PaymentMethodSelector
                selectedMethod={paymentMethod}
                onSelectMethod={setPaymentMethod}
              />
            </div>
          </section>
        </div>

        {/* Kolom Kanan: Ringkasan Properti & Biaya */}
        <aside className="lg:col-span-5">
          <div className="sticky top-24 rounded-2xl border border-white/90 bg-white p-6 ring-1 ring-border-soft/80 shadow-[0_12px_36px_rgba(19,42,46,0.08)]">
            <div className="flex gap-4 border-b border-border-soft pb-5">
              {thumbnailPhoto ? (
                <img
                  src={thumbnailPhoto}
                  alt={villa.name}
                  width={112}
                  height={84}
                  className="h-[84px] w-[112px] shrink-0 rounded-xl object-cover"
                />
              ) : (
                <div className="flex h-[84px] w-[112px] shrink-0 items-center justify-center rounded-xl bg-teal-mist text-teal-primary">
                  <Building2 aria-hidden="true" className="h-7 w-7" />
                </div>
              )}

              <div className="min-w-0 flex-1">
                <span className="inline-flex items-center gap-1 rounded-md bg-teal-tint px-2 py-0.5 text-xs font-semibold text-teal-hover">
                  <ShieldCheck aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>Pemilik Terverifikasi</span>
                </span>
                <h2 className="mt-1.5 line-clamp-2 text-base font-bold text-pine-dark">
                  {villa.name}
                </h2>
                <p className="mt-1 flex items-center gap-1 truncate text-xs text-pine-muted">
                  <MapPin aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                  <span>{villa.address}</span>
                </p>
              </div>
            </div>

            <div className="space-y-3 border-b border-border-soft py-5 text-sm">
              {activeOffer ? (
                <>
                  <div className="flex items-center justify-between text-pine-muted">
                    <span>Tarif reguler per malam</span>
                    <span className="line-through">
                      {formatRupiah(villa.pricePerNight)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-teal-hover">
                    <span className="font-medium">Tarif negosiasi per malam</span>
                    <span className="font-bold">
                      {formatRupiah(activeOffer.offeredPrice)}
                    </span>
                  </div>
                </>
              ) : (
                <div className="flex items-center justify-between text-pine-muted">
                  <span>Tarif dasar per malam</span>
                  <span className="font-medium text-pine-dark">
                    {formatRupiah(villa.pricePerNight)}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between text-pine-muted">
                <span>Durasi menginap</span>
                <span className="font-medium text-pine-dark">
                  {nights > 0 ? `${nights} malam` : "Pilih tanggal valid"}
                </span>
              </div>

              {activeOffer && nights > 0 && negotiationSavings > 0 && (
                <div className="flex items-center justify-between text-teal-hover">
                  <span>Hemat dari harga nego</span>
                  <span className="font-semibold">
                    - {formatRupiah(negotiationSavings)}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between text-pine-muted">
                <span>Kebijakan pembatalan</span>
                <span className="font-medium text-teal-hover">
                  Gratis hingga H-{villa.cancellationDeadlineDays}
                </span>
              </div>

              {!offerId && voucherCode.trim() && (
                <div className="flex items-center justify-between text-teal-hover">
                  <span>Kode voucher diterapkan</span>
                  <span className="font-semibold">{voucherCode.trim()}</span>
                </div>
              )}
            </div>

            <div className="flex items-baseline justify-between py-5">
              <div>
                <p className="text-sm font-bold text-pine-dark">
                  {activeOffer ? "Total Harga Nego" : "Estimasi Total"}
                </p>
                <p className="text-xs text-pine-muted">
                  {activeOffer
                    ? `Tarif reguler ${formatRupiah(regularSubtotal)}`
                    : voucherCode.trim()
                    ? "Potongan voucher dihitung saat konfirmasi"
                    : "Termasuk seluruh biaya sewa properti"}
                </p>
              </div>
              <p className="text-xl font-bold text-terracotta-accent">
                {formatRupiah(estimatedSubtotal)}
              </p>
            </div>

            <button
              type="submit"
              disabled={
                createReservationMutation.isPending ||
                nights < 1 ||
                Boolean(offerId && authStatus === "authenticated" && !offerValidation.isValid)
              }
              className="flex min-h-[48px] w-full items-center justify-center rounded-xl bg-teal-primary px-5 text-sm font-semibold text-white transition-colors hover:bg-teal-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary disabled:opacity-60"
            >
              {createReservationMutation.isPending
                ? "Mengunci Jadwal & Membuat Pesanan..."
                : authStatus === "authenticated"
                ? "Buat Reservasi & Lanjut Bayar"
                : "Masuk untuk Melanjutkan Reservasi"}
            </button>
          </div>
        </aside>
      </form>
    </div>
  );
}