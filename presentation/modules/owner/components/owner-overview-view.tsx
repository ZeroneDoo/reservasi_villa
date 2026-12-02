"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Building2,
  CalendarCheck,
  CalendarRange,
  CheckCircle2,
  ChevronRight,
  Clock,
  Download,
  ExternalLink,
  Eye,
  MoreHorizontal,
  Plus,
  RefreshCw,
  ShieldAlert,
  Wallet,
} from "lucide-react";
import { DashboardStatCard } from "@/presentation/modules/dashboard/components/dashboard-stat-card";
import {
  DashboardTableCard,
  exportRowsToCsv,
} from "@/presentation/modules/dashboard/components/dashboard-table-card";
import {
  OwnerReservationItem,
  useOwnerOverview,
} from "../hooks/use-owner-portal";

function formatRupiah(amount: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatShortDate(dateInput: string) {
  return new Date(dateInput).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

const RESERVATION_STATUS_META: Record<
  string,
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

export function OwnerOverviewView() {
  const { data, isLoading, isFetching, isError, refetch } = useOwnerOverview();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [selectedReservation, setSelectedReservation] =
    useState<OwnerReservationItem | null>(null);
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

  const reservations = data?.recentReservations ?? [];

  const filteredReservations = useMemo(() => {
    return reservations.filter((item) => {
      const matchesStatus =
        statusFilter === "ALL" || item.status === statusFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        item.bookingCode.toLowerCase().includes(q) ||
        item.villa.name.toLowerCase().includes(q) ||
        (item.customer.profile?.fullName || item.customer.email)
          .toLowerCase()
          .includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [reservations, searchQuery, statusFilter]);

  const pageSize = 6;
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
  const pendingPayCount = reservations.filter(
    (r) => r.status === "PENDING_PAYMENT"
  ).length;

  function handleExportCsv() {
    exportRowsToCsv(
      "ringkasan-reservasi-owner.csv",
      [
        "Kode Booking",
        "Villa",
        "Penyewa",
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
        formatShortDate(r.checkInDate),
        formatShortDate(r.checkOutDate),
        r.guestCount,
        r.totalPrice,
        RESERVATION_STATUS_META[r.status]?.label || r.status,
      ])
    );
  }

  return (
    <main className="mx-auto max-w-[1360px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      {/* Breadcrumb & Judul Halaman Langsung */}
      <div>
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-xs text-pine-muted"
        >
          <span>Portal Owner</span>
          <ChevronRight aria-hidden="true" className="h-3.5 w-3.5" />
          <span className="font-semibold text-pine-dark">Ringkasan</span>
        </nav>
        <h1 className="mt-1 text-xl font-bold tracking-tight text-pine-dark sm:text-2xl">
          Ringkasan Operasional Properti
        </h1>
        <p className="mt-1 text-xs text-pine-muted sm:text-sm">
          Pantau performa properti villa, permintaan kunjungan survey, dan
          reservasi tamu terbaru Anda.
        </p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-28 animate-pulse rounded-xl border border-border-soft bg-white"
            />
          ))}
        </div>
      ) : isError || !data ? (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-white p-6 text-center"
        >
          <AlertCircle
            aria-hidden="true"
            className="mx-auto h-7 w-7 text-rose-700"
          />
          <p className="mt-2 text-sm font-bold text-pine-dark">
            Gagal Memuat Ringkasan Owner
          </p>
          <p className="mt-1 text-xs text-pine-muted">
            Terjadi gangguan saat mengambil data properti dan transaksi Anda.
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-4 inline-flex h-9 items-center justify-center rounded-lg bg-teal-primary px-4 text-xs font-semibold text-white hover:bg-teal-hover"
          >
            Muat Ulang
          </button>
        </div>
      ) : (
        <>
          {/* Banner Verifikasi Identitas Owner (jika belum disetujui) */}
          {data.role !== "OWNER" &&
            data.verification?.status !== "APPROVED" && (
              <div className="flex flex-col gap-3.5 rounded-xl border border-teal-primary/25 bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-tint text-teal-primary">
                    <ShieldAlert aria-hidden="true" className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="text-sm font-semibold text-pine-dark">
                      {data.verification?.status === "PENDING"
                        ? "Pengajuan Verifikasi Owner Sedang Ditinjau Admin"
                        : data.verification?.status === "REJECTED"
                        ? "Pengajuan Verifikasi Owner Ditolak"
                        : "Lengkapi Verifikasi Identitas untuk Menambahkan Villa"}
                    </h2>
                    <p className="mt-0.5 text-xs text-pine-muted">
                      {data.verification?.status === "PENDING"
                        ? "Dokumen Anda telah diterima. Anda dapat menambahkan properti segera setelah verifikasi disetujui."
                        : data.verification?.status === "REJECTED"
                        ? `Alasan penolakan: ${
                            data.verification.rejectionReason ||
                            "Dokumen belum memenuhi ketentuan."
                          }`
                        : "Pemilik properti wajib memverifikasi KTP atau bukti kepemilikan sebelum menayangkan villa."}
                    </p>
                  </div>
                </div>

                <Link
                  href="/owner/verification"
                  className="inline-flex h-9 shrink-0 items-center justify-center rounded-lg bg-teal-primary px-4 text-xs font-semibold text-white hover:bg-teal-hover"
                >
                  {data.verification?.status === "PENDING"
                    ? "Lihat Status"
                    : "Ajukan Verifikasi"}
                </Link>
              </div>
            )}

          {/* 4 Kartu Statistik Tanpa Pembungkus Luar */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <DashboardStatCard
              label="Total Properti Villa"
              value={String(data.summary.totalVillas).padStart(2, "0")}
              helperText={`${data.summary.approvedVillas} terverifikasi aktif`}
              Icon={Building2}
              tone="teal"
            />
            <DashboardStatCard
              label="Survey Menunggu"
              value={String(data.summary.pendingSurveysCount).padStart(2, "0")}
              helperText="Permintaan kunjungan lokasi baru"
              Icon={CalendarCheck}
              tone="amber"
            />
            <DashboardStatCard
              label="Reservasi Aktif"
              value={String(data.summary.activeReservationsCount).padStart(
                2,
                "0"
              )}
              helperText="Terkonfirmasi & sedang menginap"
              Icon={CalendarRange}
              tone="teal"
            />
            <DashboardStatCard
              label="Pendapatan Terkonfirmasi"
              value={formatRupiah(data.summary.totalConfirmedRevenue)}
              helperText="Akumulasi reservasi lunas"
              Icon={Wallet}
              tone="terracotta"
            />
          </div>

          {/* Tabel Reservasi Masuk Terbaru dengan Toolbar Bertingkat */}
          <div ref={menuContainerRef}>
            <DashboardTableCard
              stackedFilters
              totalFilteredCount={filteredReservations.length}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              searchPlaceholder="Cari kode booking, nama villa, atau penyewa..."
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
                {
                  value: "PENDING_PAYMENT",
                  label: "Menunggu Bayar",
                  count: pendingPayCount,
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
                    aria-label="Segarkan data"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-soft bg-white text-pine-dark transition-colors hover:bg-surface-page disabled:opacity-50"
                  >
                    <RefreshCw
                      aria-hidden="true"
                      className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
                    />
                  </button>

                  {reservations.length > 0 && (
                    <button
                      type="button"
                      onClick={handleExportCsv}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-soft bg-white px-3 text-xs font-semibold text-pine-dark transition-colors hover:bg-surface-page"
                    >
                      <Download aria-hidden="true" className="h-3.5 w-3.5" />
                      <span>Ekspor Excel</span>
                    </button>
                  )}

                  <Link
                    href="/owner/villas"
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-teal-primary px-3.5 text-xs font-semibold text-white transition-colors hover:bg-teal-hover"
                  >
                    <Plus aria-hidden="true" className="h-3.5 w-3.5" />
                    <span>Kelola Villa</span>
                  </Link>
                </>
              }
            >
              {pagedReservations.length === 0 ? (
                <div className="p-8 text-center text-xs text-pine-muted">
                  Tidak ada reservasi masuk yang sesuai dengan kata kunci atau
                  filter saat ini.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-[13px]">
                    <thead>
                      <tr className="border-b border-border-soft bg-surface-page/70 text-xs font-medium text-pine-muted">
                        <th className="px-4 py-3 sm:px-5">Penyewa</th>
                        <th className="px-4 py-3 sm:px-5">Properti Villa</th>
                        <th className="px-4 py-3 sm:px-5">Kode Booking</th>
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
                        const guestInitial = guestName.charAt(0).toUpperCase();
                        const statusMeta = RESERVATION_STATUS_META[
                          res.status
                        ] || {
                          label: res.status,
                          badgeClass:
                            "border-border-soft bg-surface-page text-pine-muted",
                        };

                        return (
                          <tr
                            key={res.id}
                            className="transition-colors hover:bg-surface-page/70"
                          >
                            <td className="px-4 py-3 sm:px-5">
                              <div className="flex items-center gap-2.5">
                                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-teal-tint text-[11px] font-bold text-teal-primary">
                                  {guestInitial}
                                </span>
                                <div className="min-w-0">
                                  <p className="truncate font-medium text-pine-dark">
                                    {guestName}
                                  </p>
                                  <p className="truncate text-[11px] text-pine-muted">
                                    {res.customer.email}
                                  </p>
                                </div>
                              </div>
                            </td>

                            <td className="px-4 py-3 font-medium text-pine-dark sm:px-5">
                              {res.villa.name}
                            </td>

                            <td className="px-4 py-3 font-mono text-xs text-pine-muted sm:px-5">
                              {res.bookingCode}
                            </td>

                            <td className="px-4 py-3 text-xs text-pine-muted sm:px-5">
                              {formatShortDate(res.checkInDate)} –{" "}
                              {formatShortDate(res.checkOutDate)} (
                              {res.guestCount} tamu)
                            </td>

                            <td className="px-4 py-3 font-semibold text-pine-dark tabular-nums sm:px-5">
                              {formatRupiah(res.totalPrice)}
                            </td>

                            <td className="px-4 py-3 sm:px-5">
                              <span
                                className={`inline-flex rounded-md border px-2 py-0.5 text-[11px] font-medium ${statusMeta.badgeClass}`}
                              >
                                {statusMeta.label}
                              </span>
                            </td>

                            <td className="px-4 py-3 sm:px-5">
                              <div className="relative flex items-center justify-end gap-1">
                                <button
                                  type="button"
                                  onClick={() => setSelectedReservation(res)}
                                  title="Lihat Detail Reservasi"
                                  aria-label={`Lihat detail reservasi ${res.bookingCode}`}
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
                                  aria-label="Aksi lainnya"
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
                                    className="absolute top-9 right-0 z-30 w-48 rounded-xl border border-border-soft bg-white py-1.5 text-left shadow-lg"
                                  >
                                    <Link
                                      href="/owner/reservations"
                                      onClick={() => setOpenMenuId(null)}
                                      className="flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-pine-dark hover:bg-surface-page"
                                    >
                                      <CalendarRange
                                        aria-hidden="true"
                                        className="h-3.5 w-3.5 text-teal-primary"
                                      />
                                      <span>Kelola di Reservasi</span>
                                    </Link>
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

          {/* Panel Ringkas Permintaan Survey Terbaru */}
          <section className="overflow-hidden rounded-xl border border-border-soft bg-white">
            <div className="flex items-center justify-between gap-2 border-b border-border-soft px-4 py-3.5 sm:px-5">
              <div>
                <h2 className="text-sm font-semibold text-pine-dark">
                  Permintaan Survey Lokasi Terbaru
                </h2>
                <p className="mt-0.5 text-xs text-pine-muted">
                  Tinjau dan setujui jadwal kunjungan calon penyewa
                </p>
              </div>
              <Link
                href="/owner/surveys"
                className="inline-flex h-8 items-center rounded-lg border border-border-soft bg-white px-3 text-xs font-semibold text-pine-dark transition-colors hover:bg-surface-page"
              >
                Semua Survey
              </Link>
            </div>

            {data.recentSurveys.length === 0 ? (
              <p className="py-8 text-center text-xs text-pine-muted">
                Belum ada permintaan survey lokasi dari calon penyewa.
              </p>
            ) : (
              <ul className="divide-y divide-border-soft">
                {data.recentSurveys.map((survey) => (
                  <li
                    key={survey.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-surface-page/70 sm:px-5"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface-page text-teal-primary ring-1 ring-border-soft">
                        <Building2
                          aria-hidden="true"
                          strokeWidth={1.75}
                          className="h-4 w-4"
                        />
                      </span>
                      <div>
                        <p className="text-[13px] font-semibold text-pine-dark">
                          {survey.villa.name}
                        </p>
                        <p className="text-xs text-pine-muted">
                          {survey.customer.profile?.fullName ||
                            survey.customer.email}{" "}
                          · {formatShortDate(survey.surveyDate)} (
                          {survey.startTime} – {survey.endTime})
                        </p>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                        survey.status === "PENDING"
                          ? "border-amber-200/80 bg-amber-50 text-amber-800"
                          : survey.status === "APPROVED"
                          ? "border-teal-primary/20 bg-teal-tint text-teal-primary"
                          : "border-border-soft bg-surface-page text-pine-muted"
                      }`}
                    >
                      {survey.status === "PENDING" ? (
                        <>
                          <Clock aria-hidden="true" className="h-3 w-3" />
                          <span>Menunggu Konfirmasi</span>
                        </>
                      ) : survey.status === "APPROVED" ? (
                        <>
                          <CheckCircle2 aria-hidden="true" className="h-3 w-3" />
                          <span>Disetujui</span>
                        </>
                      ) : (
                        <span>{survey.status}</span>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}

      {/* Modal Detail Singkat Reservasi */}
      {selectedReservation && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="overview-res-detail-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-pine-dark/55 p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-border-soft bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3 border-b border-border-soft pb-3.5">
              <div>
                <p className="font-mono text-xs font-semibold text-teal-primary">
                  {selectedReservation.bookingCode}
                </p>
                <h3
                  id="overview-res-detail-title"
                  className="mt-0.5 text-base font-bold text-pine-dark"
                >
                  {selectedReservation.villa.name}
                </h3>
              </div>
              <span
                className={`inline-flex rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                  RESERVATION_STATUS_META[selectedReservation.status]
                    ?.badgeClass ?? "border-border-soft bg-surface-page"
                }`}
              >
                {RESERVATION_STATUS_META[selectedReservation.status]?.label ??
                  selectedReservation.status}
              </span>
            </div>

            <dl className="mt-4 space-y-2.5 text-xs">
              <div className="flex justify-between gap-2">
                <dt className="text-pine-muted">Nama Penyewa</dt>
                <dd className="font-semibold text-pine-dark">
                  {selectedReservation.customer.profile?.fullName ||
                    selectedReservation.customer.email}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-pine-muted">Kontak</dt>
                <dd className="text-pine-dark">
                  {selectedReservation.customer.profile?.phoneNumber ||
                    selectedReservation.customer.email}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-pine-muted">Check-in / Check-out</dt>
                <dd className="font-medium text-pine-dark">
                  {formatShortDate(selectedReservation.checkInDate)} –{" "}
                  {formatShortDate(selectedReservation.checkOutDate)}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-pine-muted">Jumlah Tamu</dt>
                <dd className="text-pine-dark">
                  {selectedReservation.guestCount} orang
                </dd>
              </div>
              <div className="flex justify-between gap-2 border-t border-border-soft pt-2.5">
                <dt className="font-semibold text-pine-dark">Total Pembayaran</dt>
                <dd className="text-sm font-bold text-terracotta-accent tabular-nums">
                  {formatRupiah(selectedReservation.totalPrice)}
                </dd>
              </div>
            </dl>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedReservation(null)}
                className="inline-flex h-9 items-center justify-center rounded-lg border border-border-soft bg-white px-4 text-xs font-semibold text-pine-dark hover:bg-surface-page"
              >
                Tutup
              </button>
              <Link
                href="/owner/reservations"
                className="inline-flex h-9 items-center justify-center rounded-lg bg-teal-primary px-4 text-xs font-semibold text-white hover:bg-teal-hover"
              >
                Kelola Reservasi
              </Link>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}