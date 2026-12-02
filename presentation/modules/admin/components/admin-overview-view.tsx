"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  Building2,
  FileSpreadsheet,
  ShieldCheck,
  Users,
  Wallet,
} from "lucide-react";
import { DashboardPageHeader } from "@/presentation/modules/dashboard/components/dashboard-shell";
import {
  DashboardStatCard,
  DashboardStatGroup,
} from "@/presentation/modules/dashboard/components/dashboard-stat-card";
import {
  DashboardTableCard,
  exportRowsToCsv,
} from "@/presentation/modules/dashboard/components/dashboard-table-card";
import { useAdminOverview } from "../hooks/use-admin-portal";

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

function getReservationStatusBadge(status: string) {
  switch (status) {
    case "CONFIRMED":
      return {
        label: "Terkonfirmasi",
        badgeClass: "border-teal-primary/20 bg-teal-tint text-teal-primary",
        dotClass: "bg-teal-primary",
      };
    case "CHECKED_IN":
      return {
        label: "Sedang Menginap",
        badgeClass: "border-sky-200/80 bg-sky-50 text-sky-800",
        dotClass: "bg-sky-500",
      };
    case "COMPLETED":
      return {
        label: "Selesai",
        badgeClass: "border-emerald-200/80 bg-emerald-50 text-emerald-800",
        dotClass: "bg-emerald-500",
      };
    case "PENDING_PAYMENT":
      return {
        label: "Menunggu Bayar",
        badgeClass: "border-amber-200/80 bg-amber-50 text-amber-800",
        dotClass: "bg-amber-500",
      };
    default:
      return {
        label: status,
        badgeClass: "border-slate-200/80 bg-slate-100 text-slate-600",
        dotClass: "bg-slate-400",
      };
  }
}

export function AdminOverviewView() {
  const { data, isLoading, isFetching, isError, refetch } = useAdminOverview();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);

  const filteredReservations = useMemo(() => {
    const list = data?.recentReservations ?? [];
    return list.filter((item) => {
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
  }, [data?.recentReservations, searchQuery, statusFilter]);

  const pageSize = 6;
  const pagedReservations = filteredReservations.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  function handleExportCsv() {
    exportRowsToCsv(
      "transaksi-platform-villastay.csv",
      ["Kode Booking", "Villa", "Penyewa", "Check-In", "Check-Out", "Total", "Status"],
      filteredReservations.map((r) => [
        r.bookingCode,
        r.villa.name,
        r.customer.profile?.fullName || r.customer.email,
        formatShortDate(r.checkInDate),
        formatShortDate(r.checkOutDate),
        r.totalPrice,
        getReservationStatusBadge(r.status).label,
      ])
    );
  }

  return (
    <>
      <DashboardPageHeader
        breadcrumbs={["Panel Admin", "Ringkasan Platform"]}
        title="Pusat Kendali & Moderasi VillaStay"
        description="Pantau antrean verifikasi pemilik properti, kelayakan listing villa baru, dan arus transaksi platform."
        onRefresh={() => refetch()}
        isRefreshing={isFetching}
        primaryAction={
          <Link
            href="/admin/verifications"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-teal-primary px-3.5 text-xs font-semibold text-white transition-colors hover:bg-teal-hover focus-visible:outline-2 focus-visible:outline-teal-primary"
          >
            <span>Tinjau Verifikasi</span>
            <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
          </Link>
        }
      />

      <main className="mx-auto max-w-[1360px] space-y-5 px-4 py-5 sm:px-6 lg:px-7">
        {isLoading ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-24 animate-pulse rounded-xl border border-border-soft bg-white"
                />
              ))}
            </div>
            <div className="h-64 animate-pulse rounded-xl border border-border-soft bg-white" />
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
              Gagal Memuat Ringkasan Admin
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
            {/* Baris 4 Kartu Quick Stats Platform */}
            <DashboardStatGroup title="Ringkasan Platform">
              <DashboardStatCard
                label="Verifikasi Owner Pending"
                value={data.summary.pendingApplicationsCount}
                helperText={`${data.summary.totalOwners} Owner aktif terdaftar`}
                Icon={ShieldCheck}
                tone="amber"
              />
              <DashboardStatCard
                label="Villa Menunggu Moderasi"
                value={data.summary.pendingVillasCount}
                helperText={`${data.summary.approvedVillasCount} villa lolos moderasi`}
                Icon={Building2}
                tone="amber"
              />
              <DashboardStatCard
                label="Total Pengguna"
                value={data.summary.totalUsers}
                helperText="Admin, Owner & Customer"
                Icon={Users}
                tone="teal"
              />
              <DashboardStatCard
                label="Volume Transaksi Lunas"
                value={formatRupiah(data.summary.grossTransactionVolume)}
                helperText={`${data.summary.paidReservationsCount} reservasi terkonfirmasi`}
                Icon={Wallet}
                tone="terracotta"
              />
            </DashboardStatGroup>

            {/* Dua Kartu Antrean Prioritas */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              {/* Card 1: Antrean Verifikasi Owner */}
              <section className="overflow-hidden rounded-2xl border border-border-soft bg-white lg:col-span-6">
                <div className="flex items-center justify-between gap-3 border-b border-border-soft bg-teal-mist/75 px-5 py-3.5">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-teal-primary ring-1 ring-teal-primary/20">
                      <ShieldCheck aria-hidden="true" className="h-4 w-4" />
                    </span>
                    <div>
                      <h2 className="text-sm font-bold text-pine-dark">
                        Antrean Verifikasi Owner
                      </h2>
                      <p className="text-xs text-pine-muted">
                        Pengajuan identitas calon pemilik properti
                      </p>
                    </div>
                  </div>
                  <Link
                    href="/admin/verifications"
                    className="inline-flex h-8 shrink-0 items-center rounded-lg p-1 text-xs font-semibold text-teal-primary transition-colors hover:bg-teal-primary hover:text-white"
                  >
                    <ArrowUpRight />
                  </Link>
                </div>

                <div className="px-5">
                  {data.recentApplications.length === 0 ? (
                    <p className="py-8 text-center text-xs text-pine-muted">
                      Tidak ada pengajuan verifikasi Owner yang menunggu tinjauan.
                    </p>
                  ) : (
                    <ul className="divide-y divide-border-soft">
                      {data.recentApplications.map((app) => (
                        <li
                          key={app.id}
                          className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-[13px] font-semibold text-pine-dark">
                              {app.fullName}
                            </p>
                            <p className="text-xs text-pine-muted">
                              {app.applicant.email} · {app.documents.length} dokumen lampiran
                            </p>
                          </div>
                          <Link
                            href="/admin/verifications"
                            className="inline-flex h-8 items-center rounded-lg bg-teal-tint px-3 text-xs font-semibold text-teal-primary transition-colors hover:bg-teal-primary hover:text-white"
                          >
                            Periksa Dokumen
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </section>

              {/* Card 2: Antrean Moderasi Villa Baru */}
              <section className="overflow-hidden rounded-2xl border border-border-soft bg-white lg:col-span-6">
                <div className="flex items-center justify-between gap-3 border-b border-border-soft bg-teal-mist/75 px-5 py-3.5">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-teal-primary ring-1 ring-teal-primary/20">
                      <Building2 aria-hidden="true" className="h-4 w-4" />
                    </span>
                    <div>
                      <h2 className="text-sm font-bold text-pine-dark">
                        Antrean Moderasi Villa Baru
                      </h2>
                      <p className="text-xs text-pine-muted">
                        Properti baru yang menunggu kelayakan tayang
                      </p>
                    </div>
                  </div>
                  <Link
                    href="/admin/villas"
                    className="inline-flex h-8 shrink-0 items-center rounded-lg p-1 text-xs font-semibold text-teal-primary transition-colors hover:bg-teal-primary hover:text-white"
                  >
                    <ArrowUpRight />
                  </Link>
                </div>

                <div className="px-5">
                  {data.recentVillas.length === 0 ? (
                    <p className="py-8 text-center text-xs text-pine-muted">
                      Seluruh pengajuan properti villa telah dimoderasi.
                    </p>
                  ) : (
                    <ul className="divide-y divide-border-soft">
                      {data.recentVillas.map((v) => (
                        <li
                          key={v.id}
                          className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-[13px] font-semibold text-pine-dark">
                              {v.name}
                            </p>
                            <p className="text-xs text-pine-muted">
                              Pemilik: {v.owner.profile?.fullName || v.owner.email} ·{" "}
                              <span className="font-semibold text-terracotta-accent tabular-nums">
                                {formatRupiah(v.pricePerNight)}
                              </span>
                              /malam
                            </p>
                          </div>
                          <Link
                            href="/admin/villas"
                            className="inline-flex h-8 items-center rounded-lg bg-teal-tint px-3 text-xs font-semibold text-teal-primary transition-colors hover:bg-teal-primary hover:text-white"
                          >
                            Moderasi Villa
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </section>
            </div>

            {/* Tabel Transaksi Reservasi Terbaru */}
            <DashboardTableCard
              stackedFilters
              totalFilteredCount={filteredReservations.length}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              searchPlaceholder="Cari kode booking, villa, atau penyewa..."
              filterTabs={[
                { value: "ALL", label: "Semua" },
                { value: "CONFIRMED", label: "Terkonfirmasi" },
                { value: "PENDING_PAYMENT", label: "Menunggu Bayar" },
                { value: "CHECKED_IN", label: "Menginap" },
                { value: "COMPLETED", label: "Selesai" },
              ]}
              activeFilter={statusFilter}
              onFilterChange={setStatusFilter}
              toolbarActions={
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border-soft bg-white px-3 text-xs font-medium text-pine-dark transition-colors hover:bg-surface-page focus-visible:outline-2 focus-visible:outline-teal-primary"
                >
                  <FileSpreadsheet
                    aria-hidden="true"
                    strokeWidth={1.75}
                    className="h-3.5 w-3.5 text-teal-primary"
                  />
                  <span>Ekspor Excel</span>
                </button>
              }
              page={page}
              pageSize={pageSize}
              onPageChange={setPage}
            >
              {pagedReservations.length === 0 ? (
                <div className="p-8 text-center text-xs text-pine-muted">
                  Tidak ada transaksi reservasi yang sesuai filter.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-[13px]">
                    <thead>
                      <tr className="border-b border-border-soft bg-surface-page/70 text-xs font-medium text-pine-muted">
                        <th className="px-4 py-3 sm:px-5">Kode Booking</th>
                        <th className="px-4 py-3 sm:px-5">Villa</th>
                        <th className="px-4 py-3 sm:px-5">Penyewa</th>
                        <th className="px-4 py-3 sm:px-5">Jadwal Menginap</th>
                        <th className="px-4 py-3 sm:px-5">Total</th>
                        <th className="px-4 py-3 sm:px-5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-soft">
                      {pagedReservations.map((res) => {
                        const statusMeta = getReservationStatusBadge(
                          res.status
                        );
                        return (
                          <tr
                            key={res.id}
                            className="transition-colors hover:bg-surface-page/70"
                          >
                            <td className="px-4 py-3.5 font-mono text-xs font-semibold text-pine-dark sm:px-5">
                              {res.bookingCode}
                            </td>
                            <td className="px-4 py-3.5 font-semibold text-pine-dark sm:px-5">
                              {res.villa.name}
                            </td>
                            <td className="px-4 py-3.5 text-pine-muted sm:px-5">
                              {res.customer.profile?.fullName ||
                                res.customer.email}
                            </td>
                            <td className="px-4 py-3.5 text-xs text-pine-muted sm:px-5">
                              {formatShortDate(res.checkInDate)} –{" "}
                              {formatShortDate(res.checkOutDate)}
                            </td>
                            <td className="px-4 py-3.5 font-semibold text-terracotta-accent tabular-nums sm:px-5">
                              {formatRupiah(res.totalPrice)}
                            </td>
                            <td className="px-4 py-3.5 sm:px-5">
                              <span
                                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium ${statusMeta.badgeClass}`}
                              >
                                <span
                                  aria-hidden="true"
                                  className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass}`}
                                />
                                <span>{statusMeta.label}</span>
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </DashboardTableCard>
          </>
        )}
      </main>
    </>
  );
}