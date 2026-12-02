"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Building2,
  CalendarRange,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Copy,
  CreditCard,
  DoorOpen,
  Download,
  ExternalLink,
  Eye,
  Mail,
  MoreHorizontal,
  Phone,
  Receipt,
  RefreshCw,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { useToast } from "@/presentation/components/toast-provider";
import { DashboardStatCard } from "@/presentation/modules/dashboard/components/dashboard-stat-card";
import {
  DashboardTableCard,
  exportRowsToCsv,
} from "@/presentation/modules/dashboard/components/dashboard-table-card";
import {
  OwnerReservationItem,
  useOwnerReservations,
  useUpdateOwnerReservationStatus,
} from "../hooks/use-owner-portal";

const RESERVATION_STATUS_META: Record<
  OwnerReservationItem["status"],
  { label: string; badgeClass: string }
> = {
  PENDING_PAYMENT: {
    label: "Menunggu Bayar",
    badgeClass: "border-amber-200/80 bg-amber-50 text-amber-800",
  },
  CONFIRMED: {
    label: "Terkonfirmasi",
    badgeClass: "border-teal-primary/20 bg-teal-tint text-teal-primary",
  },
  CHECKED_IN: {
    label: "Sedang Menginap",
    badgeClass: "border-sky-200/80 bg-sky-50 text-sky-800",
  },
  COMPLETED: {
    label: "Selesai",
    badgeClass: "border-border-soft bg-teal-mist text-pine-dark",
  },
  CANCELLED: {
    label: "Dibatalkan",
    badgeClass: "border-rose-200/80 bg-rose-50 text-rose-700",
  },
  EXPIRED: {
    label: "Kedaluwarsa",
    badgeClass: "border-slate-200/80 bg-slate-100 text-slate-600",
  },
};

const PAYMENT_STATUS_META: Record<
  string,
  { label: string; badgeClass: string }
> = {
  PAID: {
    label: "PAID (Lunas)",
    badgeClass: "border-teal-primary bg-teal-primary text-white",
  },
  PENDING: {
    label: "PENDING",
    badgeClass: "border-amber-300 bg-amber-100 text-amber-900",
  },
  FAILED: {
    label: "FAILED",
    badgeClass: "border-rose-300 bg-rose-100 text-rose-800",
  },
  REFUNDED: {
    label: "REFUNDED",
    badgeClass: "border-slate-300 bg-slate-100 text-slate-700",
  },
};

const PAYMENT_METHOD_ASSETS: Record<
  string,
  {
    label: string;
    shortCode: string;
    imageSrc: string;
  }
> = {
  VA_BCA: {
    label: "BCA Virtual Account",
    shortCode: "BCA",
    imageSrc: "/assets/img/methode_payments/bca.png",
  },
  VA_BNI: {
    label: "BNI Virtual Account",
    shortCode: "BNI",
    imageSrc: "/assets/img/methode_payments/bni.png",
  },
  VA_BRI: {
    label: "BRI Virtual Account (BRIVA)",
    shortCode: "BRI",
    imageSrc: "/assets/img/methode_payments/bri.png",
  },
  VA_PERMATA: {
    label: "Permata Virtual Account",
    shortCode: "PERMATA",
    imageSrc: "/assets/img/methode_payments/permata.png",
  },
  MANDIRI_BILL: {
    label: "Mandiri Bill Payment",
    shortCode: "MANDIRI",
    imageSrc: "/assets/img/methode_payments/mandiri.png",
  },
  QRIS: {
    label: "QRIS (Pembayaran Instan)",
    shortCode: "QRIS",
    imageSrc: "/assets/img/methode_payments/qris.png",
  },
};

function formatRupiah(amount: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDateId(dateInput: string) {
  return new Date(dateInput).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatDateTimeId(dateInput: string) {
  return new Date(dateInput).toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function PaymentMethodLogo({ method }: { method: string }) {
  const [imgError, setImgError] = useState(false);
  const meta = PAYMENT_METHOD_ASSETS[method];

  if (!meta || imgError) {
    return (
      <div className="flex h-11 w-16 shrink-0 items-center justify-center rounded-lg border border-border-soft bg-white px-2 text-center">
        {meta ? (
          <span className="font-mono text-xs font-bold text-pine-dark">
            {meta.shortCode}
          </span>
        ) : (
          <CreditCard aria-hidden="true" className="h-5 w-5 text-teal-primary" />
        )}
      </div>
    );
  }

  return (
    <div className="flex h-11 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border-soft bg-white p-1.5">
      <img
        src={meta.imageSrc}
        alt={`Logo ${meta.label}`}
        width={56}
        height={32}
        onError={() => setImgError(true)}
        className="h-full w-full object-contain"
      />
    </div>
  );
}

function VillaThumbnailBox({
  photoUrl,
  villaName,
}: {
  photoUrl?: string;
  villaName: string;
}) {
  const [imgError, setImgError] = useState(false);

  if (!photoUrl || imgError) {
    return (
      <div className="flex h-16 w-20 shrink-0 items-center justify-center rounded-xl border border-border-soft bg-teal-tint text-teal-primary">
        <Building2 aria-hidden="true" className="h-7 w-7" />
      </div>
    );
  }

  return (
    <img
      src={photoUrl}
      alt={`Foto ${villaName}`}
      width={80}
      height={64}
      onError={() => setImgError(true)}
      className="h-16 w-20 shrink-0 rounded-xl border border-border-soft object-cover"
    />
  );
}

function GuestAvatarCircle({
  avatarUrl,
  guestName,
  size = "md",
}: {
  avatarUrl?: string | null;
  guestName: string;
  size?: "sm" | "md";
}) {
  const [imgError, setImgError] = useState(false);
  const initial = guestName.trim().charAt(0).toUpperCase() || "T";
  const dimensionClass =
    size === "sm" ? "h-8 w-8 text-xs" : "h-12 w-12 text-base";
  const pixelSize = size === "sm" ? 32 : 48;

  if (!avatarUrl || imgError) {
    return (
      <span
        aria-hidden="true"
        className={`flex shrink-0 items-center justify-center rounded-full border border-teal-primary/25 bg-teal-tint font-bold text-teal-hover ${dimensionClass}`}
      >
        {initial}
      </span>
    );
  }

  return (
    <img
      src={avatarUrl}
      alt={`Foto profil ${guestName}`}
      width={pixelSize}
      height={pixelSize}
      onError={() => setImgError(true)}
      className={`shrink-0 rounded-full border border-border-soft object-cover ${dimensionClass}`}
    />
  );
}

export function OwnerReservationsView() {
  const toast = useToast();
  const {
    data: reservations = [],
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useOwnerReservations();
  const statusMutation = useUpdateOwnerReservationStatus();

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [page, setPage] = useState(1);

  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [detailReservation, setDetailReservation] =
    useState<OwnerReservationItem | null>(null);
  const [copiedTrx, setCopiedTrx] = useState(false);
  const menuContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(e.target as Node)
      ) {
        setOpenMenuId(null);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setDetailReservation(null);
        setOpenMenuId(null);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  const filteredReservations = useMemo(() => {
    return reservations.filter((r) => {
      const matchesStatus =
        statusFilter === "ALL" || r.status === statusFilter;
      const q = searchQuery.trim().toLowerCase();
      const guestName = r.customer.profile?.fullName || r.customer.email;
      const matchesQuery =
        !q ||
        r.bookingCode.toLowerCase().includes(q) ||
        r.villa.name.toLowerCase().includes(q) ||
        guestName.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [reservations, searchQuery, statusFilter]);

  const pageSize = 8;
  const pagedReservations = filteredReservations.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  const confirmedCount = reservations.filter(
    (r) => r.status === "CONFIRMED"
  ).length;
  const checkedInCount = reservations.filter(
    (r) => r.status === "CHECKED_IN"
  ).length;
  const completedCount = reservations.filter(
    (r) => r.status === "COMPLETED"
  ).length;
  const pendingPaymentCount = reservations.filter(
    (r) => r.status === "PENDING_PAYMENT"
  ).length;

  const totalRevenue = reservations
    .filter((r) => ["CONFIRMED", "CHECKED_IN", "COMPLETED"].includes(r.status))
    .reduce((sum, r) => sum + r.totalPrice, 0);

  async function handleStatusTransition(
    reservationId: string,
    status: "CHECKED_IN" | "COMPLETED"
  ) {
    try {
      await statusMutation.mutateAsync({ reservationId, status });
      toast.success(
        status === "CHECKED_IN"
          ? "Tamu ditandai Check-in"
          : "Reservasi ditandai Selesai",
        status === "COMPLETED"
          ? "Tamu kini dapat memberikan ulasan untuk properti Anda."
          : "Status kedatangan tamu berhasil diperbarui."
      );
    } catch (err) {
      toast.error(
        "Gagal memperbarui status reservasi",
        err instanceof Error ? err.message : "Terjadi kesalahan."
      );
    }
  }

  async function handleCopyTransactionCode(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedTrx(true);
      toast.success("ID Pembayaran Disalin", `${code} berhasil disalin.`);
      setTimeout(() => setCopiedTrx(false), 2000);
    } catch {
      toast.error("Gagal Menyalin", "Salin kode transaksi secara manual.");
    }
  }

  function handleExportCsv() {
    exportRowsToCsv(
      "reservasi-masuk-owner.csv",
      [
        "Kode Booking",
        "Nama Villa",
        "Nama Tamu",
        "Email",
        "Check-In",
        "Check-Out",
        "Jumlah Tamu",
        "Total Tarif",
        "Status",
      ],
      filteredReservations.map((r) => [
        r.bookingCode,
        r.villa.name,
        r.customer.profile?.fullName || r.customer.email,
        r.customer.email,
        formatDateId(r.checkInDate),
        formatDateId(r.checkOutDate),
        r.guestCount,
        r.totalPrice,
        RESERVATION_STATUS_META[r.status]?.label || r.status,
      ])
    );
  }

  function openDetailModal(reservation: OwnerReservationItem) {
    setCopiedTrx(false);
    setDetailReservation(reservation);
  }

  const activePayment = detailReservation?.payments?.[0] ?? null;
  const activePaymentMeta = activePayment
    ? PAYMENT_METHOD_ASSETS[activePayment.paymentMethod]
    : null;
  const detailSubtotal =
    detailReservation?.subtotal ?? detailReservation?.totalPrice ?? 0;
  const detailDiscount = detailReservation?.totalDiscount ?? 0;

  return (
    <main className="mx-auto max-w-[1360px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      {/* Breadcrumb & Judul Halaman */}
      <div>
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-xs text-pine-muted"
        >
          <span>Portal Owner</span>
          <ChevronRight aria-hidden="true" className="h-3.5 w-3.5" />
          <span className="font-semibold text-pine-dark">Reservasi Masuk</span>
        </nav>
        <h1 className="mt-1 text-xl font-bold tracking-tight text-pine-dark sm:text-2xl">
          Daftar Reservasi Masuk
        </h1>
        <p className="mt-1 text-xs text-pine-muted sm:text-sm">
          Pantau jadwal kedatangan tamu dan perbarui status check-in maupun
          penyelesaian masa inap.
        </p>
      </div>

      {/* 4 Kartu Statistik Tanpa Pembungkus Luar */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardStatCard
          label="Total Reservasi"
          value={reservations.length}
          helperText="Seluruh pesanan masuk"
          Icon={CalendarRange}
          tone="teal"
        />
        <DashboardStatCard
          label="Siap Check-In"
          value={confirmedCount}
          helperText="Sudah lunas & terkonfirmasi"
          Icon={Clock}
          tone="amber"
        />
        <DashboardStatCard
          label="Sedang Menginap"
          value={checkedInCount}
          helperText="Tamu aktif di properti"
          Icon={DoorOpen}
          tone="teal"
        />
        <DashboardStatCard
          label="Total Pendapatan"
          value={formatRupiah(totalRevenue)}
          helperText="Dari reservasi terkonfirmasi"
          Icon={Wallet}
          tone="terracotta"
        />
      </div>

      {/* Konten Utama Tabel */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-24 animate-pulse rounded-xl border border-border-soft bg-white"
            />
          ))}
        </div>
      ) : isError ? (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-white p-6 text-center"
        >
          <AlertCircle
            aria-hidden="true"
            className="mx-auto h-7 w-7 text-rose-700"
          />
          <p className="mt-2 text-sm font-bold text-pine-dark">
            Gagal Memuat Daftar Reservasi
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-4 inline-flex h-9 items-center justify-center rounded-lg bg-teal-primary px-4 text-xs font-semibold text-white hover:bg-teal-hover"
          >
            Muat Ulang
          </button>
        </div>
      ) : reservations.length === 0 ? (
        <div className="rounded-xl border border-border-soft bg-white p-10 text-center">
          <CalendarRange
            aria-hidden="true"
            className="mx-auto h-10 w-10 text-teal-primary"
          />
          <h2 className="mt-3 text-base font-bold text-pine-dark">
            Belum Ada Reservasi Masuk
          </h2>
          <p className="mx-auto mt-1 max-w-md text-xs text-pine-muted sm:text-sm">
            Reservasi yang dibuat penyewa pada properti villa Anda akan tercatat
            otomatis di halaman ini.
          </p>
        </div>
      ) : (
        <div ref={menuContainerRef}>
          <DashboardTableCard
            stackedFilters
            totalFilteredCount={filteredReservations.length}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            searchPlaceholder="Cari kode booking, nama villa, atau tamu..."
            filterTabs={[
              { value: "ALL", label: "Semua", count: reservations.length },
              {
                value: "CONFIRMED",
                label: "Terkonfirmasi",
                count: confirmedCount,
              },
              {
                value: "CHECKED_IN",
                label: "Sedang Menginap",
                count: checkedInCount,
              },
              { value: "COMPLETED", label: "Selesai", count: completedCount },
              {
                value: "PENDING_PAYMENT",
                label: "Menunggu Bayar",
                count: pendingPaymentCount,
              },
            ]}
            activeFilter={statusFilter}
            onFilterChange={setStatusFilter}
            page={page}
            pageSize={pageSize}
            onPageChange={setPage}
            toolbarActions={
              <>
                <button
                  type="button"
                  onClick={() => refetch()}
                  disabled={isFetching}
                  title="Segarkan"
                  aria-label="Segarkan data reservasi"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-soft bg-white text-pine-dark transition-colors hover:bg-surface-page disabled:opacity-50"
                >
                  <RefreshCw
                    aria-hidden="true"
                    className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
                  />
                </button>

                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-soft bg-white px-3 text-xs font-semibold text-pine-dark transition-colors hover:bg-surface-page"
                >
                  <Download aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>Ekspor Excel</span>
                </button>
              </>
            }
          >
            {pagedReservations.length === 0 ? (
              <div className="p-8 text-center text-xs text-pine-muted">
                Tidak ada reservasi yang cocok dengan kata kunci atau filter
                Anda.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-[13px]">
                  <thead>
                    <tr className="border-b border-border-soft bg-surface-page/70 text-xs font-medium text-pine-muted">
                      <th className="px-4 py-3 sm:px-5">Penyewa</th>
                      <th className="px-4 py-3 sm:px-5">Properti &amp; Kode</th>
                      <th className="px-4 py-3 sm:px-5">Jadwal Menginap</th>
                      <th className="px-4 py-3 sm:px-5">Total Tarif</th>
                      <th className="px-4 py-3 sm:px-5">Status</th>
                      <th className="px-4 py-3 text-right sm:px-5">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-soft">
                    {pagedReservations.map((res) => {
                      const guestName =
                        res.customer.profile?.fullName || res.customer.email;
                      const statusMeta = RESERVATION_STATUS_META[res.status];

                      return (
                        <tr
                          key={res.id}
                          className="transition-colors hover:bg-surface-page/70"
                        >
                          <td className="px-4 py-3.5 sm:px-5">
                            <div className="flex items-center gap-2.5">
                              <GuestAvatarCircle
                                avatarUrl={res.customer.profile?.avatar}
                                guestName={guestName}
                                size="sm"
                              />
                              <div className="min-w-0">
                                <p className="truncate font-semibold text-pine-dark">
                                  {guestName}
                                </p>
                                <p className="truncate text-[11px] text-pine-muted">
                                  {res.customer.profile?.phoneNumber ||
                                    res.customer.email}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-4 py-3.5 sm:px-5">
                            <p className="font-medium text-pine-dark">
                              {res.villa.name}
                            </p>
                            <p className="mt-0.5 font-mono text-[11px] text-pine-muted">
                              {res.bookingCode} · {res.guestCount} tamu
                            </p>
                          </td>

                          <td className="px-4 py-3.5 text-xs sm:px-5">
                            <p className="font-medium text-pine-dark">
                              {formatDateId(res.checkInDate)} –{" "}
                              {formatDateId(res.checkOutDate)}
                            </p>
                            <p className="mt-0.5 text-[11px] text-pine-muted">
                              Check-in {res.villa.checkInTime || "14:00"} ·
                              Check-out {res.villa.checkOutTime || "12:00"}
                            </p>
                          </td>

                          <td className="px-4 py-3.5 font-bold text-terracotta-accent tabular-nums sm:px-5">
                            {formatRupiah(res.totalPrice)}
                          </td>

                          <td className="px-4 py-3.5 sm:px-5">
                            <span
                              className={`inline-flex rounded-md border px-2.5 py-0.5 text-[11px] font-medium ${statusMeta.badgeClass}`}
                            >
                              {statusMeta.label}
                            </span>
                          </td>

                          <td className="px-4 py-3.5 sm:px-5">
                            <div className="relative flex items-center justify-end gap-1.5">
                              {res.status === "CONFIRMED" && (
                                <button
                                  type="button"
                                  disabled={statusMutation.isPending}
                                  onClick={() =>
                                    handleStatusTransition(res.id, "CHECKED_IN")
                                  }
                                  title="Tandai Tamu Check-in"
                                  aria-label={`Tandai tamu check-in untuk ${res.bookingCode}`}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-teal-primary text-white transition-colors hover:bg-teal-hover disabled:opacity-50"
                                >
                                  <DoorOpen
                                    aria-hidden="true"
                                    className="h-4 w-4"
                                  />
                                </button>
                              )}

                              {res.status === "CHECKED_IN" && (
                                <button
                                  type="button"
                                  disabled={statusMutation.isPending}
                                  onClick={() =>
                                    handleStatusTransition(res.id, "COMPLETED")
                                  }
                                  title="Selesaikan Masa Inap"
                                  aria-label={`Selesaikan masa inap ${res.bookingCode}`}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-teal-primary text-white transition-colors hover:bg-teal-hover disabled:opacity-50"
                                >
                                  <CheckCircle2
                                    aria-hidden="true"
                                    className="h-4 w-4"
                                  />
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() => openDetailModal(res)}
                                title="Lihat Rincian Pembayaran & Reservasi"
                                aria-label={`Lihat rincian reservasi ${res.bookingCode}`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-soft bg-white text-pine-dark transition-colors hover:bg-teal-mist hover:text-teal-primary"
                              >
                                <Eye
                                  aria-hidden="true"
                                  className="h-3.5 w-3.5"
                                />
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  setOpenMenuId((prev) =>
                                    prev === res.id ? null : res.id
                                  )
                                }
                                aria-label="Menu opsi lainnya"
                                aria-expanded={openMenuId === res.id}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-soft bg-white text-pine-muted transition-colors hover:bg-surface-page hover:text-pine-dark"
                              >
                                <MoreHorizontal
                                  aria-hidden="true"
                                  className="h-4 w-4"
                                />
                              </button>

                              {openMenuId === res.id && (
                                <div
                                  role="menu"
                                  className="absolute top-9 right-0 z-30 w-52 rounded-xl border border-border-soft bg-white py-1.5 text-left shadow-lg"
                                >
                                  {res.status === "CONFIRMED" && (
                                    <button
                                      type="button"
                                      disabled={statusMutation.isPending}
                                      onClick={() => {
                                        handleStatusTransition(
                                          res.id,
                                          "CHECKED_IN"
                                        );
                                        setOpenMenuId(null);
                                      }}
                                      className="flex w-full items-center gap-2 px-3.5 py-2 text-xs font-medium text-pine-dark hover:bg-surface-page"
                                    >
                                      <DoorOpen
                                        aria-hidden="true"
                                        className="h-3.5 w-3.5 text-teal-primary"
                                      />
                                      <span>Tandai Tamu Check-in</span>
                                    </button>
                                  )}

                                  {res.status === "CHECKED_IN" && (
                                    <button
                                      type="button"
                                      disabled={statusMutation.isPending}
                                      onClick={() => {
                                        handleStatusTransition(
                                          res.id,
                                          "COMPLETED"
                                        );
                                        setOpenMenuId(null);
                                      }}
                                      className="flex w-full items-center gap-2 px-3.5 py-2 text-xs font-medium text-pine-dark hover:bg-surface-page"
                                    >
                                      <CheckCircle2
                                        aria-hidden="true"
                                        className="h-3.5 w-3.5 text-teal-primary"
                                      />
                                      <span>Selesaikan Masa Inap</span>
                                    </button>
                                  )}

                                  <button
                                    type="button"
                                    onClick={() => {
                                      openDetailModal(res);
                                      setOpenMenuId(null);
                                    }}
                                    className="flex w-full items-center gap-2 px-3.5 py-2 text-xs font-medium text-pine-dark hover:bg-surface-page"
                                  >
                                    <Eye
                                      aria-hidden="true"
                                      className="h-3.5 w-3.5 text-pine-muted"
                                    />
                                    <span>Rincian Pembayaran</span>
                                  </button>

                                  <Link
                                    href={`/villas/${res.villa.slug}`}
                                    onClick={() => setOpenMenuId(null)}
                                    className="flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-pine-dark hover:bg-surface-page"
                                  >
                                    <ExternalLink
                                      aria-hidden="true"
                                      className="h-3.5 w-3.5 text-pine-muted"
                                    />
                                    <span>Lihat Halaman Villa</span>
                                  </Link>
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </DashboardTableCard>
        </div>
      )}

      {/* Modal Rincian Pembayaran & Reservasi */}
      {detailReservation && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reservation-detail-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setDetailReservation(null);
            }
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-pine-dark/60 p-4"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-border-soft bg-white shadow-xl">
            {/* Header Modal */}
            <div className="flex items-start justify-between gap-4 border-b border-border-soft px-6 py-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-teal-mist px-2.5 py-0.5 font-mono text-xs font-bold text-pine-dark">
                    {detailReservation.bookingCode}
                  </span>
                  <span
                    className={`inline-flex rounded-md border px-2.5 py-0.5 text-[11px] font-medium ${
                      RESERVATION_STATUS_META[detailReservation.status]
                        .badgeClass
                    }`}
                  >
                    {RESERVATION_STATUS_META[detailReservation.status].label}
                  </span>
                </div>
                <h3
                  id="reservation-detail-modal-title"
                  className="mt-1.5 text-lg font-bold text-pine-dark"
                >
                  Rincian Pembayaran &amp; Reservasi
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setDetailReservation(null)}
                aria-label="Tutup modal rincian"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-border-soft bg-white text-pine-muted transition-colors hover:bg-teal-mist hover:text-pine-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 p-6">
              {/* Kartu Visual Properti Villa & Identitas Pemesan */}
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                {/* Kartu Villa */}
                <div className="flex items-center gap-3.5 rounded-xl border border-border-soft bg-teal-mist/45 p-3.5">
                  <VillaThumbnailBox
                    photoUrl={detailReservation.villa.photos?.[0]?.photoUrl}
                    villaName={detailReservation.villa.name}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-semibold text-teal-hover">
                      Properti Villa
                    </p>
                    <p className="mt-0.5 truncate text-sm font-bold text-pine-dark">
                      {detailReservation.villa.name}
                    </p>
                    <p className="mt-1 flex items-center gap-1 text-xs text-pine-muted">
                      <Users aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                      <span>{detailReservation.guestCount} tamu</span>
                    </p>
                  </div>
                </div>

                {/* Kartu Pemesan */}
                <div className="flex items-center gap-3.5 rounded-xl border border-border-soft bg-white p-3.5">
                  <GuestAvatarCircle
                    avatarUrl={detailReservation.customer.profile?.avatar}
                    guestName={
                      detailReservation.customer.profile?.fullName ||
                      detailReservation.customer.email
                    }
                    size="md"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-semibold text-pine-muted">
                      Identitas Pemesan
                    </p>
                    <p className="mt-0.5 truncate text-sm font-bold text-pine-dark">
                      {detailReservation.customer.profile?.fullName ||
                        detailReservation.customer.email}
                    </p>
                    <div className="mt-1 space-y-0.5 text-[11px] text-pine-muted">
                      <p className="flex items-center gap-1 truncate">
                        <Mail aria-hidden="true" className="h-3 w-3 shrink-0" />
                        <span className="truncate">
                          {detailReservation.customer.email}
                        </span>
                      </p>
                      {detailReservation.customer.profile?.phoneNumber && (
                        <p className="flex items-center gap-1">
                          <Phone
                            aria-hidden="true"
                            className="h-3 w-3 shrink-0"
                          />
                          <span>
                            {detailReservation.customer.profile.phoneNumber}
                          </span>
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Jadwal Menginap */}
              <div className="rounded-xl border border-border-soft bg-white p-4">
                <p className="text-xs font-bold text-pine-dark">
                  Jadwal Menginap
                </p>
                <div className="mt-2.5 grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
                  <div className="rounded-lg bg-teal-mist/50 px-3 py-2">
                    <span className="text-pine-muted">Check-in</span>
                    <p className="mt-0.5 font-semibold text-pine-dark">
                      {formatDateId(detailReservation.checkInDate)} (
                      {detailReservation.villa.checkInTime || "14:00"})
                    </p>
                  </div>
                  <div className="rounded-lg bg-teal-mist/50 px-3 py-2">
                    <span className="text-pine-muted">Check-out</span>
                    <p className="mt-0.5 font-semibold text-pine-dark">
                      {formatDateId(detailReservation.checkOutDate)} (
                      {detailReservation.villa.checkOutTime || "12:00"})
                    </p>
                  </div>
                </div>
              </div>

              {/* Transaksi Pembayaran dengan Sorotan Badge ID & Logo Statis */}
              <div className="rounded-xl border border-border-soft bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-bold text-pine-dark">
                    Transaksi Pembayaran
                  </p>

                  {activePayment && (
                    <span
                      className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-[11px] font-semibold ${
                        PAYMENT_STATUS_META[activePayment.status]?.badgeClass ??
                        "border-border-soft bg-teal-mist text-pine-dark"
                      }`}
                    >
                      {PAYMENT_STATUS_META[activePayment.status]?.label ??
                        activePayment.status}
                    </span>
                  )}
                </div>

                {!activePayment ? (
                  <p className="mt-3 text-xs text-pine-muted">
                    Belum ada catatan transaksi pembayaran untuk reservasi ini.
                  </p>
                ) : (
                  <div className="mt-3 space-y-3.5 text-xs">
                    {/* Baris ID Pembayaran (TRX) berbentuk Badge */}
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-teal-primary/25 bg-teal-tint/60 px-3.5 py-2.5">
                      <span className="inline-flex items-center gap-1.5 font-medium text-pine-dark">
                        <Receipt
                          aria-hidden="true"
                          className="h-4 w-4 text-teal-primary"
                        />
                        <span>ID Pembayaran (TRX)</span>
                      </span>

                      <div className="flex items-center gap-1.5">
                        <span className="inline-flex items-center rounded-lg border border-teal-primary/35 bg-white px-2.5 py-1 font-mono text-xs font-bold text-teal-hover">
                          {activePayment.transactionCode}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyTransactionCode(
                              activePayment.transactionCode
                            )
                          }
                          title="Salin ID Pembayaran"
                          aria-label={`Salin ID pembayaran ${activePayment.transactionCode}`}
                          className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-border-soft bg-white text-pine-dark transition-colors hover:bg-teal-mist focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
                        >
                          {copiedTrx ? (
                            <Check
                              aria-hidden="true"
                              className="h-3.5 w-3.5 text-teal-primary"
                            />
                          ) : (
                            <Copy aria-hidden="true" className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Kartu Metode Pembayaran + Gambar Statis */}
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-soft bg-teal-mist/35 p-3">
                      <div className="flex items-center gap-3">
                        <PaymentMethodLogo
                          method={activePayment.paymentMethod}
                        />
                        <div>
                          <p className="text-[11px] text-pine-muted">
                            Metode Pembayaran
                          </p>
                          <p className="mt-0.5 text-xs font-bold text-pine-dark">
                            {activePaymentMeta?.label ??
                              activePayment.paymentMethod}
                          </p>
                          {activePayment.vaNumber && (
                            <p className="mt-0.5 font-mono text-[11px] text-pine-muted">
                              VA: {activePayment.vaNumber}
                            </p>
                          )}
                          {activePayment.billerCode &&
                            activePayment.billKey && (
                              <p className="mt-0.5 font-mono text-[11px] text-pine-muted">
                                Perusahaan: {activePayment.billerCode} · Kode:{" "}
                                {activePayment.billKey}
                              </p>
                            )}
                        </div>
                      </div>

                      {activePayment.paidAt && (
                        <div className="text-right">
                          <p className="text-[11px] text-pine-muted">
                            Waktu Lunas
                          </p>
                          <p className="mt-0.5 font-semibold text-pine-dark">
                            {formatDateTimeId(activePayment.paidAt)}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Rincian Tagihan */}
                    <div className="space-y-1.5 border-t border-border-soft pt-3">
                      <div className="flex items-center justify-between text-pine-muted">
                        <span>Subtotal</span>
                        <span className="font-medium text-pine-dark tabular-nums">
                          {formatRupiah(detailSubtotal)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-pine-muted">
                        <span>Diskon</span>
                        <span className="font-medium text-pine-dark tabular-nums">
                          -{formatRupiah(detailDiscount)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between border-t border-border-soft pt-2">
                        <span className="text-xs font-bold text-pine-dark">
                          Total Pembayaran
                        </span>
                        <span className="text-base font-bold text-terracotta-accent tabular-nums">
                          {formatRupiah(detailReservation.totalPrice)}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Footer Modal */}
            <div className="flex justify-end border-t border-border-soft bg-teal-mist/25 px-6 py-3.5">
              <button
                type="button"
                onClick={() => setDetailReservation(null)}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-teal-primary px-5 text-xs font-semibold text-white transition-colors hover:bg-teal-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
              >
                Tutup Rincian
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}