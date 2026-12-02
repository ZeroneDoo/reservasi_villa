"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  BadgePercent,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  Eye,
  FileSpreadsheet,
  Hash,
  Layers,
  Lock,
  Plus,
  Sparkles,
  Tag,
  TicketPercent,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { useToast } from "@/presentation/components/toast-provider";
import { DashboardPageHeader } from "@/presentation/modules/dashboard/components/dashboard-shell";
import {
  DashboardStatCard,
  DashboardStatGroup,
} from "@/presentation/modules/dashboard/components/dashboard-stat-card";
import {
  DashboardTableCard,
  exportRowsToCsv,
} from "@/presentation/modules/dashboard/components/dashboard-table-card";
import {
  AdminVoucherItem,
  useAdminVouchers,
  useCreateAdminVoucher,
  useToggleAdminVoucherStatus,
} from "../hooks/use-admin-portal";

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

export function AdminVouchersView() {
  const toast = useToast();
  const {
    data: vouchers = [],
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useAdminVouchers();
  const createMutation = useCreateAdminVoucher();
  const toggleMutation = useToggleAdminVoucherStatus();

  const [searchQuery, setSearchQuery] = useState("");
  const [visibilityFilter, setVisibilityFilter] = useState("ALL");
  const [page, setPage] = useState(1);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [discountType, setDiscountType] = useState<"PERCENTAGE" | "FIXED">(
    "PERCENTAGE"
  );
  const [discountValue, setDiscountValue] = useState("10");
  const [maxDiscount, setMaxDiscount] = useState("250000");
  const [minTransaction, setMinTransaction] = useState("500000");
  const [quota, setQuota] = useState("50");
  const [validFrom, setValidFrom] = useState("");
  const [validUntil, setValidUntil] = useState("");
  const [visibility, setVisibility] = useState<"PUBLIC" | "PRIVATE">("PUBLIC");

  const filtered = useMemo(() => {
    return vouchers.filter((v) => {
      const matchesVis =
        visibilityFilter === "ALL" || v.visibility === visibilityFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        v.code.toLowerCase().includes(q) ||
        v.name.toLowerCase().includes(q);
      return matchesVis && matchesQuery;
    });
  }, [vouchers, searchQuery, visibilityFilter]);

  const pageSize = 8;
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  async function handleCreateVoucher(e: React.FormEvent) {
    e.preventDefault();
    try {
      await createMutation.mutateAsync({
        code: code.trim().toUpperCase(),
        name: name.trim(),
        discountType,
        discountValue: Number(discountValue),
        maxDiscount:
          discountType === "PERCENTAGE" && maxDiscount
            ? Number(maxDiscount)
            : null,
        minTransaction: Number(minTransaction || 0),
        quota: Number(quota),
        validFrom,
        validUntil,
        visibility,
      });
      toast.success(
        "Voucher berhasil dibuat",
        `Kode promo ${code.trim().toUpperCase()} telah ditambahkan.`
      );
      setIsModalOpen(false);
      setCode("");
      setName("");
    } catch (err) {
      toast.error(
        "Gagal membuat voucher",
        err instanceof Error ? err.message : "Periksa kembali isian formulir."
      );
    }
  }

  async function handleToggleStatus(v: AdminVoucherItem) {
    const nextStatus = v.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    try {
      await toggleMutation.mutateAsync({
        voucherId: v.id,
        status: nextStatus,
      });
      toast.success(
        nextStatus === "ACTIVE" ? "Voucher diaktifkan" : "Voucher dinonaktifkan",
        `Status voucher ${v.code} diperbarui.`
      );
    } catch (err) {
      toast.error(
        "Gagal mengubah status voucher",
        err instanceof Error ? err.message : "Terjadi kesalahan."
      );
    }
  }

  function handleExportCsv() {
    exportRowsToCsv(
      "daftar-voucher-villastay.csv",
      ["Kode", "Nama Promo", "Tipe", "Nilai Diskon", "Kuota", "Terpakai", "Visibilitas", "Status"],
      filtered.map((v) => [
        v.code,
        v.name,
        v.discountType,
        v.discountValue,
        v.quota,
        v.counts.redemptions,
        v.visibility,
        v.status,
      ])
    );
  }

  const activeCount = vouchers.filter((v) => v.status === "ACTIVE").length;
  const publicCount = vouchers.filter((v) => v.visibility === "PUBLIC").length;
  const privateCount = vouchers.filter(
    (v) => v.visibility === "PRIVATE"
  ).length;

  return (
    <>
      <DashboardPageHeader
        breadcrumbs={["Panel Admin", "Kelola Voucher"]}
        title="Manajemen Voucher & Promosi"
        description="Buat dan kendalikan kode promo publik maupun voucher khusus untuk pelanggan terpilih."
        onRefresh={() => refetch()}
        isRefreshing={isFetching}
      />

      <main className="mx-auto max-w-[1360px] space-y-5 px-4 py-5 sm:px-6 lg:px-7">
        <DashboardStatGroup title="Ringkasan Voucher">
          <DashboardStatCard
            label="Total Voucher"
            value={vouchers.length}
            helperText="Semua program promosi"
            Icon={TicketPercent}
            tone="teal"
          />
          <DashboardStatCard
            label="Voucher Aktif"
            value={activeCount}
            helperText="Dapat digunakan saat checkout"
            Icon={CheckCircle2}
            tone="teal"
          />
          <DashboardStatCard
            label="Voucher Publik"
            value={publicCount}
            helperText="Terbuka untuk seluruh tamu"
            Icon={TicketPercent}
            tone="amber"
          />
          <DashboardStatCard
            label="Voucher Privat"
            value={privateCount}
            helperText="Khusus tamu terassign"
            Icon={Lock}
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
              Gagal Memuat Daftar Voucher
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
            searchPlaceholder="Cari kode atau nama promo voucher..."
            filterTabs={[
              { value: "ALL", label: "Semua", count: vouchers.length },
              { value: "PUBLIC", label: "Publik", count: publicCount },
              { value: "PRIVATE", label: "Privat", count: privateCount },
            ]}
            activeFilter={visibilityFilter}
            onFilterChange={setVisibilityFilter}
            toolbarActions={
              <>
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

                <button
                  type="button"
                  onClick={() => setIsModalOpen(true)}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-teal-primary px-3 text-xs font-semibold text-white transition-colors hover:bg-teal-hover focus-visible:outline-2 focus-visible:outline-teal-primary"
                >
                  <Plus
                    aria-hidden="true"
                    strokeWidth={2}
                    className="h-3.5 w-3.5"
                  />
                  <span>Buat Voucher</span>
                </button>
              </>
            }
            page={page}
            pageSize={pageSize}
            onPageChange={setPage}
          >
            {paged.length === 0 ? (
              <div className="p-8 text-center text-xs text-pine-muted">
                Tidak ada voucher yang sesuai filter saat ini.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-[13px]">
                  <thead>
                    <tr className="border-b border-border-soft bg-surface-page/70 text-xs font-medium text-pine-muted">
                      <th className="px-4 py-3 sm:px-5">Kode & Nama Promo</th>
                      <th className="px-4 py-3 sm:px-5">Potongan</th>
                      <th className="px-4 py-3 sm:px-5">Kuota</th>
                      <th className="px-4 py-3 sm:px-5">Masa Berlaku</th>
                      <th className="px-4 py-3 sm:px-5">Status</th>
                      <th className="px-4 py-3 text-right sm:px-5">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-soft">
                    {paged.map((v) => (
                      <tr
                        key={v.id}
                        className="transition-colors hover:bg-surface-page/70"
                      >
                        <td className="px-4 py-3.5 sm:px-5">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-teal-primary">
                              {v.code}
                            </span>
                            <span className="rounded bg-surface-page px-1.5 py-0.5 text-[10px] font-semibold text-pine-muted">
                              {v.visibility}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-pine-dark">
                            {v.name}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 font-semibold text-terracotta-accent tabular-nums sm:px-5">
                          {v.discountType === "PERCENTAGE"
                            ? `${v.discountValue}%`
                            : formatRupiah(v.discountValue)}
                          <p className="text-[11px] font-normal text-pine-muted">
                            Min. transaksi {formatRupiah(v.minTransaction)}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-pine-dark tabular-nums sm:px-5">
                          {v.counts.redemptions} / {v.quota} terpakai
                        </td>
                        <td className="px-4 py-3.5 text-xs text-pine-muted sm:px-5">
                          {formatShortDate(v.validFrom)} –{" "}
                          {formatShortDate(v.validUntil)}
                        </td>
                        <td className="px-4 py-3.5 sm:px-5">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium ${v.status === "ACTIVE"
                              ? "border-teal-primary/20 bg-teal-tint text-teal-primary"
                              : "border-slate-200/80 bg-slate-100 text-slate-600"
                              }`}
                          >
                            <span
                              aria-hidden="true"
                              className={`h-1.5 w-1.5 rounded-full ${v.status === "ACTIVE"
                                ? "bg-teal-primary"
                                : "bg-slate-400"
                                }`}
                            />
                            <span>
                              {v.status === "ACTIVE" ? "Aktif" : "Nonaktif"}
                            </span>
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-right sm:px-5">
                          <button
                            type="button"
                            disabled={toggleMutation.isPending}
                            onClick={() => handleToggleStatus(v)}
                            className="inline-flex h-8 items-center rounded-lg border border-border-soft bg-white px-3 text-xs font-semibold text-pine-dark transition-colors hover:bg-surface-page disabled:opacity-50"
                          >
                            {v.status === "ACTIVE"
                              ? "Nonaktifkan"
                              : "Aktifkan"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </DashboardTableCard>
        )}
      </main>

      {/* Modal Tambah Voucher Baru */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="voucher-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-pine-dark/50 p-4"
        >
          <form
            onSubmit={handleCreateVoucher}
            className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-border-soft bg-white shadow-xl"
          >
            {/* Header Modal Tetap (Tidak Ikut Scroll) */}
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-border-soft bg-surface-page/80 px-6 py-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-tint text-teal-primary">
                  <TicketPercent aria-hidden="true" className="h-5 w-5" />
                </span>
                <div>
                  <h2
                    id="voucher-modal-title"
                    className="text-base font-bold text-pine-dark"
                  >
                    Buat Kode Voucher Baru
                  </h2>
                  <p className="text-xs text-pine-muted">
                    Atur identitas promo, skema potongan harga, dan periode berlaku
                  </p>
                </div>
              </div>

              <button
                type="button"
                aria-label="Tutup modal voucher"
                onClick={() => setIsModalOpen(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-soft bg-white text-pine-muted transition-colors hover:bg-teal-mist hover:text-pine-dark"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>

            {/* Isi Form yang Dapat Di-scroll (Terbagi 3 Section) */}
            <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-5">
              {/* Section 1: Identitas & Visibilitas */}
              <section className="rounded-xl border border-border-soft bg-surface-page/45 p-4">
                <div className="mb-3.5 flex items-center gap-2 border-b border-border-soft pb-2.5">
                  <Tag aria-hidden="true" className="h-4 w-4 text-teal-primary" />
                  <h3 className="text-xs font-bold tracking-wide text-pine-dark uppercase">
                    1. Identitas &amp; Visibilitas Promo
                  </h3>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="voucher-code"
                      className="flex items-center gap-1.5 text-xs font-semibold text-pine-dark"
                    >
                      <Hash aria-hidden="true" className="h-3.5 w-3.5 text-teal-primary" />
                      <span>Kode Voucher</span>
                    </label>
                    <input
                      id="voucher-code"
                      type="text"
                      required
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      placeholder="VILLABARU10"
                      className="mt-1.5 h-10 w-full rounded-lg border border-border-soft bg-white px-3 font-mono text-sm uppercase focus:border-teal-primary focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="voucher-visibility"
                      className="flex items-center gap-1.5 text-xs font-semibold text-pine-dark"
                    >
                      <Eye aria-hidden="true" className="h-3.5 w-3.5 text-teal-primary" />
                      <span>Visibilitas</span>
                    </label>
                    <select
                      id="voucher-visibility"
                      value={visibility}
                      onChange={(e) =>
                        setVisibility(e.target.value as "PUBLIC" | "PRIVATE")
                      }
                      className="mt-1.5 h-10 w-full rounded-lg border border-border-soft bg-white px-3 text-sm focus:border-teal-primary focus:outline-none"
                    >
                      <option value="PUBLIC">PUBLIC (Semua Tamu)</option>
                      <option value="PRIVATE">PRIVATE (Tamu Tertentu)</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="voucher-name"
                      className="flex items-center gap-1.5 text-xs font-semibold text-pine-dark"
                    >
                      <Sparkles aria-hidden="true" className="h-3.5 w-3.5 text-teal-primary" />
                      <span>Nama Program Promo</span>
                    </label>
                    <input
                      id="voucher-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Promo Liburan Akhir Pekan"
                      className="mt-1.5 h-10 w-full rounded-lg border border-border-soft bg-white px-3 text-sm focus:border-teal-primary focus:outline-none"
                    />
                  </div>
                </div>
              </section>

              {/* Section 2: Aturan Diskon & Syarat Transaksi */}
              <section className="rounded-xl border border-border-soft bg-surface-page/45 p-4">
                <div className="mb-3.5 flex items-center gap-2 border-b border-border-soft pb-2.5">
                  <BadgePercent aria-hidden="true" className="h-4 w-4 text-teal-primary" />
                  <h3 className="text-xs font-bold tracking-wide text-pine-dark uppercase">
                    2. Skema Diskon &amp; Syarat Transaksi
                  </h3>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="voucher-type"
                      className="flex items-center gap-1.5 text-xs font-semibold text-pine-dark"
                    >
                      <Layers aria-hidden="true" className="h-3.5 w-3.5 text-teal-primary" />
                      <span>Tipe Diskon</span>
                    </label>
                    <select
                      id="voucher-type"
                      value={discountType}
                      onChange={(e) =>
                        setDiscountType(e.target.value as "PERCENTAGE" | "FIXED")
                      }
                      className="mt-1.5 h-10 w-full rounded-lg border border-border-soft bg-white px-3 text-sm focus:border-teal-primary focus:outline-none"
                    >
                      <option value="PERCENTAGE">Persentase (%)</option>
                      <option value="FIXED">Nominal Tetap (Rp)</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="voucher-value"
                      className="flex items-center gap-1.5 text-xs font-semibold text-pine-dark"
                    >
                      <TicketPercent aria-hidden="true" className="h-3.5 w-3.5 text-teal-primary" />
                      <span>
                        Nilai Diskon {discountType === "PERCENTAGE" ? "(%)" : "(Rp)"}
                      </span>
                    </label>
                    <input
                      id="voucher-value"
                      type="number"
                      min={1}
                      required
                      value={discountValue}
                      onChange={(e) => setDiscountValue(e.target.value)}
                      className="mt-1.5 h-10 w-full rounded-lg border border-border-soft bg-white px-3 text-sm tabular-nums focus:border-teal-primary focus:outline-none"
                    />
                  </div>

                  {discountType === "PERCENTAGE" && (
                    <div>
                      <label
                        htmlFor="voucher-max-discount"
                        className="flex items-center gap-1.5 text-xs font-semibold text-pine-dark"
                      >
                        <Wallet aria-hidden="true" className="h-3.5 w-3.5 text-terracotta-accent" />
                        <span>Maksimal Potongan (Rp)</span>
                      </label>
                      <input
                        id="voucher-max-discount"
                        type="number"
                        min={0}
                        value={maxDiscount}
                        onChange={(e) => setMaxDiscount(e.target.value)}
                        className="mt-1.5 h-10 w-full rounded-lg border border-border-soft bg-white px-3 text-sm tabular-nums focus:border-teal-primary focus:outline-none"
                      />
                    </div>
                  )}

                  <div className={discountType === "PERCENTAGE" ? "" : "sm:col-span-2"}>
                    <label
                      htmlFor="voucher-min-tx"
                      className="flex items-center gap-1.5 text-xs font-semibold text-pine-dark"
                    >
                      <Wallet aria-hidden="true" className="h-3.5 w-3.5 text-teal-primary" />
                      <span>Min. Transaksi (Rp)</span>
                    </label>
                    <input
                      id="voucher-min-tx"
                      type="number"
                      min={0}
                      value={minTransaction}
                      onChange={(e) => setMinTransaction(e.target.value)}
                      className="mt-1.5 h-10 w-full rounded-lg border border-border-soft bg-white px-3 text-sm tabular-nums focus:border-teal-primary focus:outline-none"
                    />
                  </div>
                </div>
              </section>

              {/* Section 3: Kuota & Periode Berlaku */}
              <section className="rounded-xl border border-border-soft bg-surface-page/45 p-4">
                <div className="mb-3.5 flex items-center gap-2 border-b border-border-soft pb-2.5">
                  <CalendarCheck aria-hidden="true" className="h-4 w-4 text-teal-primary" />
                  <h3 className="text-xs font-bold tracking-wide text-pine-dark uppercase">
                    3. Kuota &amp; Masa Berlaku
                  </h3>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="voucher-quota"
                      className="flex items-center gap-1.5 text-xs font-semibold text-pine-dark"
                    >
                      <Users aria-hidden="true" className="h-3.5 w-3.5 text-teal-primary" />
                      <span>Kuota Pemakaian (Kali)</span>
                    </label>
                    <input
                      id="voucher-quota"
                      type="number"
                      min={1}
                      required
                      value={quota}
                      onChange={(e) => setQuota(e.target.value)}
                      className="mt-1.5 h-10 w-full rounded-lg border border-border-soft bg-white px-3 text-sm tabular-nums focus:border-teal-primary focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="voucher-valid-from"
                      className="flex items-center gap-1.5 text-xs font-semibold text-pine-dark"
                    >
                      <Calendar aria-hidden="true" className="h-3.5 w-3.5 text-teal-primary" />
                      <span>Berlaku Mulai</span>
                    </label>
                    <input
                      id="voucher-valid-from"
                      type="datetime-local"
                      required
                      value={validFrom}
                      onChange={(e) => setValidFrom(e.target.value)}
                      className="mt-1.5 h-10 w-full rounded-lg border border-border-soft bg-white px-3 text-sm focus:border-teal-primary focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="voucher-valid-until"
                      className="flex items-center gap-1.5 text-xs font-semibold text-pine-dark"
                    >
                      <CalendarCheck aria-hidden="true" className="h-3.5 w-3.5 text-terracotta-accent" />
                      <span>Berlaku Sampai</span>
                    </label>
                    <input
                      id="voucher-valid-until"
                      type="datetime-local"
                      required
                      value={validUntil}
                      onChange={(e) => setValidUntil(e.target.value)}
                      className="mt-1.5 h-10 w-full rounded-lg border border-border-soft bg-white px-3 text-sm focus:border-teal-primary focus:outline-none"
                    />
                  </div>
                </div>
              </section>
            </div>

            {/* Footer Modal Tetap (Tidak Ikut Scroll) */}
            <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-border-soft bg-surface-page/70 px-6 py-3.5">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="inline-flex h-10 items-center rounded-lg border border-border-soft bg-white px-4 text-xs font-semibold text-pine-dark transition-colors hover:bg-teal-mist"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={createMutation.isPending}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-teal-primary px-4 text-xs font-semibold text-white transition-colors hover:bg-teal-hover disabled:opacity-60"
              >
                <CheckCircle2 aria-hidden="true" className="h-4 w-4" />
                <span>{createMutation.isPending ? "Menyimpan..." : "Simpan Voucher"}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}