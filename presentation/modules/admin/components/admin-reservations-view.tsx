"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  CalendarRange,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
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
import { useAdminReservations } from "../hooks/use-admin-portal";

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

function getStatusBadge(status: string) {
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

export function AdminReservationsView() {
  const {
    data: reservations = [],
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useAdminReservations();

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    return reservations.filter((r) => {
      const matchesStatus =
        statusFilter === "ALL" || r.status === statusFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        r.bookingCode.toLowerCase().includes(q) ||
        r.villa.name.toLowerCase().includes(q) ||
        (r.customer.profile?.fullName || r.customer.email)
          .toLowerCase()
          .includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [reservations, searchQuery, statusFilter]);

  const pageSize = 10;
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  function handleExportCsv() {
    exportRowsToCsv(
      "seluruh-reservasi-villastay.csv",
      [
        "Kode Booking",
        "Villa",
        "Pemilik Villa",
        "Penyewa",
        "Check-In",
        "Check-Out",
        "Total",
        "Status",
      ],
      filtered.map((r) => [
        r.bookingCode,
        r.villa.name,
        r.villa.owner.profile?.fullName || r.villa.owner.email,
        r.customer.profile?.fullName || r.customer.email,
        formatShortDate(r.checkInDate),
        formatShortDate(r.checkOutDate),
        r.totalPrice,
        getStatusBadge(r.status).label,
      ])
    );
  }

  const paidList = reservations.filter((r) =>
    ["CONFIRMED", "CHECKED_IN", "COMPLETED"].includes(r.status)
  );
  const pendingCount = reservations.filter(
    (r) => r.status === "PENDING_PAYMENT"
  ).length;
  const totalGross = paidList.reduce((sum, r) => sum + r.totalPrice, 0);

  return (
    <>
      <DashboardPageHeader
        breadcrumbs={["Panel Admin", "Monitor Reservasi"]}
        title="Monitor Transaksi & Reservasi Platform"
        description="Awasi seluruh jadwal menginap, kode transaksi pembayaran, dan status pemesanan lintas properti."
        onRefresh={() => refetch()}
        isRefreshing={isFetching}
      />

      <main className="mx-auto max-w-[1360px] space-y-5 px-4 py-5 sm:px-6 lg:px-7">
        <DashboardStatGroup title="Ringkasan Reservasi">
          <DashboardStatCard
            label="Total Reservasi"
            value={reservations.length}
            helperText="Seluruh pesanan masuk"
            Icon={CalendarRange}
            tone="teal"
          />
          <DashboardStatCard
            label="Reservasi Lunas"
            value={paidList.length}
            helperText="Terkonfirmasi, menginap & selesai"
            Icon={CheckCircle2}
            tone="teal"
          />
          <DashboardStatCard
            label="Menunggu Pembayaran"
            value={pendingCount}
            helperText="Belum diselesaikan tamu"
            Icon={Clock}
            tone="amber"
          />
          <DashboardStatCard
            label="Total Nilai Transaksi"
            value={formatRupiah(totalGross)}
            helperText="Akumulasi pembayaran lunas"
            Icon={Wallet}
            tone="terracotta"
          />
        </DashboardStatGroup>

        {isLoading ? (
          <div className="h-64 animate-pulse rounded-xl border border-border-soft bg-white" />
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
              Gagal Memuat Data Reservasi
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-4 inline-flex h-9 items-center justify-center rounded-lg bg-teal-primary px-4 text-xs font-semibold text-white hover:bg-teal-hover"
            >
              Coba Lagi
            </button>
          </div>
        ) : (
          <DashboardTableCard
            stackedFilters
            totalFilteredCount={filtered.length}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            searchPlaceholder="Cari kode booking, nama villa, atau penyewa..."
            filterTabs={[
              { value: "ALL", label: "Semua", count: reservations.length },
              { value: "CONFIRMED", label: "Terkonfirmasi" },
              {
                value: "PENDING_PAYMENT",
                label: "Menunggu Bayar",
                count: pendingCount,
              },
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
            {paged.length === 0 ? (
              <div className="p-8 text-center text-xs text-pine-muted">
                Tidak ada data reservasi yang sesuai filter.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-[13px]">
                  <thead>
                    <tr className="border-b border-border-soft bg-surface-page/70 text-xs font-medium text-pine-muted">
                      <th className="px-4 py-3 sm:px-5">Kode Booking</th>
                      <th className="px-4 py-3 sm:px-5">Villa & Pemilik</th>
                      <th className="px-4 py-3 sm:px-5">Penyewa</th>
                      <th className="px-4 py-3 sm:px-5">Jadwal</th>
                      <th className="px-4 py-3 sm:px-5">Total Bayar</th>
                      <th className="px-4 py-3 sm:px-5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-soft">
                    {paged.map((r) => {
                      const statusMeta = getStatusBadge(r.status);
                      const latestPayment = r.payments[0];
                      return (
                        <tr
                          key={r.id}
                          className="transition-colors hover:bg-surface-page/70"
                        >
                          <td className="px-4 py-3.5 sm:px-5">
                            <p className="font-mono text-xs font-semibold text-pine-dark">
                              {r.bookingCode}
                            </p>
                            {latestPayment && (
                              <p className="mt-0.5 font-mono text-[11px] text-pine-muted">
                                {latestPayment.transactionCode}
                              </p>
                            )}
                          </td>
                          <td className="px-4 py-3.5 sm:px-5">
                            <p className="font-semibold text-pine-dark">
                              {r.villa.name}
                            </p>
                            <p className="text-xs text-pine-muted">
                              Owner:{" "}
                              {r.villa.owner.profile?.fullName ||
                                r.villa.owner.email}
                            </p>
                          </td>
                          <td className="px-4 py-3.5 sm:px-5">
                            <p className="font-medium text-pine-dark">
                              {r.customer.profile?.fullName || "Penyewa"}
                            </p>
                            <p className="text-xs text-pine-muted">
                              {r.customer.profile?.phoneNumber ||
                                r.customer.email}
                            </p>
                          </td>
                          <td className="px-4 py-3.5 text-xs text-pine-muted sm:px-5">
                            <p>
                              {formatShortDate(r.checkInDate)} –{" "}
                              {formatShortDate(r.checkOutDate)}
                            </p>
                            <p className="mt-0.5">{r.guestCount} tamu</p>
                          </td>
                          <td className="px-4 py-3.5 font-semibold text-terracotta-accent tabular-nums sm:px-5">
                            {formatRupiah(r.totalPrice)}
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
        )}
      </main>
    </>
  );
}