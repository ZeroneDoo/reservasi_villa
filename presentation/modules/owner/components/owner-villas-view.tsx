"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  BedDouble,
  Building2,
  CalendarOff,
  CheckCircle2,
  ChevronRight,
  Clock,
  ExternalLink,
  Eye,
  EyeOff,
  FileSpreadsheet,
  MoreHorizontal,
  Pencil,
  Plus,
  RefreshCw,
  Users,
} from "lucide-react";
import { useToast } from "@/presentation/components/toast-provider";
import { DashboardStatCard } from "@/presentation/modules/dashboard/components/dashboard-stat-card";
import {
  DashboardTableCard,
  exportRowsToCsv,
} from "@/presentation/modules/dashboard/components/dashboard-table-card";
import {
  OwnerVillaItem,
  useOwnerOverview,
  useOwnerVillas,
  useUpdateOwnerVilla,
} from "../hooks/use-owner-portal";
import { OwnerBlockedDatesModal } from "./owner-blocked-dates-modal";
import { OwnerVillaFormModal } from "./owner-villa-form-modal";

function formatRupiah(amount: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function getUnifiedVillaStatus(villa: OwnerVillaItem) {
  if (villa.verificationStatus === "REJECTED") {
    return {
      label: "Ditolak",
      badgeClass: "border-rose-200/80 bg-rose-50 text-rose-700",
      dotClass: "bg-rose-500",
    };
  }
  if (villa.verificationStatus === "PENDING") {
    return {
      label: "Menunggu Konfirmasi",
      badgeClass: "border-amber-200/80 bg-amber-50 text-amber-800",
      dotClass: "bg-amber-500",
    };
  }
  if (villa.operationalStatus === "ACTIVE") {
    return {
      label: "Aktif",
      badgeClass: "border-teal-primary/20 bg-teal-tint text-teal-primary",
      dotClass: "bg-teal-primary",
    };
  }
  return {
    label: "Nonaktif",
    badgeClass: "border-slate-200/80 bg-slate-100 text-slate-600",
    dotClass: "bg-slate-400",
  };
}

interface VillaRowActionsProps {
  villa: OwnerVillaItem;
  isUpdating: boolean;
  onEdit: (villa: OwnerVillaItem) => void;
  onOpenBlockedDates: (villa: OwnerVillaItem) => void;
  onToggleOperational: (villa: OwnerVillaItem) => void;
}

function VillaRowActions({
  villa,
  isUpdating,
  onEdit,
  onOpenBlockedDates,
  onToggleOperational,
}: VillaRowActionsProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [menuPos, setMenuPos] = useState<{ top: number; left: number } | null>(
    null
  );
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const canToggleOperational = villa.verificationStatus === "APPROVED";
  const canViewPublic =
    villa.verificationStatus === "APPROVED" &&
    villa.operationalStatus === "ACTIVE";

  useEffect(() => {
    if (!isOpen) return;

    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (
        menuRef.current &&
        !menuRef.current.contains(target) &&
        triggerRef.current &&
        !triggerRef.current.contains(target)
      ) {
        setIsOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    function handleScrollOrResize() {
      setIsOpen(false);
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    window.addEventListener("scroll", handleScrollOrResize, true);
    window.addEventListener("resize", handleScrollOrResize);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
      window.removeEventListener("scroll", handleScrollOrResize, true);
      window.removeEventListener("resize", handleScrollOrResize);
    };
  }, [isOpen]);

  function handleToggleDropdown() {
    if (isOpen) {
      setIsOpen(false);
      return;
    }
    const rect = triggerRef.current?.getBoundingClientRect();
    if (rect) {
      const dropdownWidth = 196;
      const estimatedHeight = canViewPublic
        ? 176
        : canToggleOperational
          ? 132
          : 92;
      const spaceBelow = window.innerHeight - rect.bottom;
      const top =
        spaceBelow < estimatedHeight
          ? Math.max(8, rect.top - estimatedHeight - 6)
          : rect.bottom + 6;
      const left = Math.max(8, rect.right - dropdownWidth);
      setMenuPos({ top, left });
    }
    setIsOpen(true);
  }

  return (
    <div className="flex items-center justify-end">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label={`Aksi untuk ${villa.name}`}
        title="Aksi"
        onClick={handleToggleDropdown}
        className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors focus-visible:outline-2 focus-visible:outline-teal-primary ${isOpen
            ? "border-teal-primary/30 bg-teal-tint text-teal-primary"
            : "border-border-soft bg-surface-page/80 text-pine-muted hover:bg-surface-page hover:text-pine-dark"
          }`}
      >
        <MoreHorizontal
          aria-hidden="true"
          strokeWidth={2}
          className="h-4 w-4"
        />
      </button>

      {isOpen && menuPos && (
        <div
          ref={menuRef}
          role="menu"
          style={{ top: menuPos.top, left: menuPos.left }}
          className="fixed z-50 w-[196px] rounded-xl border border-border-soft bg-white p-1.5 shadow-[0_8px_24px_-4px_rgba(19,42,46,0.14)]"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setIsOpen(false);
              onEdit(villa);
            }}
            className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-pine-dark transition-colors hover:bg-surface-page"
          >
            <Pencil
              aria-hidden="true"
              strokeWidth={1.75}
              className="h-3.5 w-3.5 text-pine-muted"
            />
            <span>Edit Detail Villa</span>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setIsOpen(false);
              onOpenBlockedDates(villa);
            }}
            className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-pine-dark transition-colors hover:bg-surface-page"
          >
            <span className="flex items-center gap-2.5">
              <CalendarOff
                aria-hidden="true"
                strokeWidth={1.75}
                className="h-3.5 w-3.5 text-pine-muted"
              />
              <span>Blokir Tanggal</span>
            </span>
            <span className="rounded bg-surface-page px-1.5 py-0.5 text-[10px] font-semibold text-pine-muted tabular-nums">
              {villa.counts.blockedDates}
            </span>
          </button>

          {canToggleOperational && (
            <button
              type="button"
              role="menuitem"
              disabled={isUpdating}
              onClick={() => {
                setIsOpen(false);
                onToggleOperational(villa);
              }}
              className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-pine-dark transition-colors hover:bg-surface-page disabled:opacity-50"
            >
              {villa.operationalStatus === "ACTIVE" ? (
                <>
                  <EyeOff
                    aria-hidden="true"
                    strokeWidth={1.75}
                    className="h-3.5 w-3.5 text-amber-700"
                  />
                  <span>Nonaktifkan Villa</span>
                </>
              ) : (
                <>
                  <Eye
                    aria-hidden="true"
                    strokeWidth={1.75}
                    className="h-3.5 w-3.5 text-teal-primary"
                  />
                  <span>Aktifkan Villa</span>
                </>
              )}
            </button>
          )}

          {canViewPublic && (
            <>
              <div className="my-1 border-t border-border-soft" />
              <Link
                href={`/villas/${villa.slug}`}
                role="menuitem"
                onClick={() => setIsOpen(false)}
                className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-teal-primary transition-colors hover:bg-teal-tint/60"
              >
                <ExternalLink
                  aria-hidden="true"
                  strokeWidth={1.75}
                  className="h-3.5 w-3.5"
                />
                <span>Lihat di Katalog</span>
              </Link>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export function OwnerVillasView() {
  const toast = useToast();
  const { data: overview } = useOwnerOverview();
  const {
    data: villas = [],
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useOwnerVillas();
  const updateVillaMutation = useUpdateOwnerVilla();

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingVilla, setEditingVilla] = useState<OwnerVillaItem | null>(null);
  const [blockedModalVilla, setBlockedModalVilla] =
    useState<OwnerVillaItem | null>(null);

  const isVerifiedOwner =
    overview?.role === "OWNER" ||
    overview?.verification?.status === "APPROVED";

  const filteredVillas = useMemo(() => {
    return villas.filter((v) => {
      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" &&
          v.verificationStatus === "APPROVED" &&
          v.operationalStatus === "ACTIVE") ||
        (statusFilter === "INACTIVE" && v.operationalStatus === "INACTIVE") ||
        v.verificationStatus === statusFilter;

      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        v.name.toLowerCase().includes(q) ||
        v.address.toLowerCase().includes(q);

      return matchesStatus && matchesQuery;
    });
  }, [villas, searchQuery, statusFilter]);

  const pageSize = 8;
  const pagedVillas = filteredVillas.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  function handleOpenCreate() {
    if (!isVerifiedOwner) {
      toast.info(
        "Verifikasi akun diperlukan",
        "Selesaikan verifikasi akun Owner sebelum menambahkan villa baru."
      );
      return;
    }
    setEditingVilla(null);
    setIsFormOpen(true);
  }

  function handleOpenEdit(villa: OwnerVillaItem) {
    setEditingVilla(villa);
    setIsFormOpen(true);
  }

  async function handleToggleOperational(villa: OwnerVillaItem) {
    const nextStatus =
      villa.operationalStatus === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    try {
      await updateVillaMutation.mutateAsync({
        villaId: villa.id,
        payload: { operationalStatus: nextStatus },
      });
      toast.success(
        nextStatus === "ACTIVE"
          ? "Villa berhasil diaktifkan"
          : "Villa dinonaktifkan sementara",
        nextStatus === "ACTIVE"
          ? "Villa kini dapat dilihat dan dipesan oleh calon tamu."
          : "Villa disembunyikan sementara dari daftar pencarian."
      );
    } catch (err) {
      toast.error(
        "Gagal mengubah status villa",
        err instanceof Error ? err.message : "Terjadi kesalahan."
      );
    }
  }

  function handleExportExcel() {
    exportRowsToCsv(
      "daftar-villa-owner.csv",
      [
        "Nama Villa",
        "Alamat",
        "Harga Per Malam",
        "Kapasitas Tamu",
        "Status",
        "Total Reservasi",
      ],
      filteredVillas.map((v) => [
        v.name,
        v.address,
        v.pricePerNight,
        v.guestCapacity,
        getUnifiedVillaStatus(v).label,
        v.counts.reservations,
      ])
    );
  }

  const approvedCount = villas.filter(
    (v) => v.verificationStatus === "APPROVED"
  ).length;
  const pendingCount = villas.filter(
    (v) => v.verificationStatus === "PENDING"
  ).length;
  const activeCount = villas.filter(
    (v) =>
      v.verificationStatus === "APPROVED" && v.operationalStatus === "ACTIVE"
  ).length;

  return (
    <>
      <main className="mx-auto max-w-[1360px] space-y-5 px-4 py-5 sm:px-6 lg:px-7">
        {/* Header Halaman & Breadcrumb langsung di atas Stats */}
        <div>
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs text-pine-muted"
          >
            <span>Portal Owner</span>
            <ChevronRight
              aria-hidden="true"
              className="h-3 w-3 text-pine-muted/60"
            />
            <span className="font-medium text-pine-dark">Villa Saya</span>
          </nav>

          <h1 className="mt-1.5 text-lg font-bold tracking-tight text-pine-dark sm:text-xl">
            Daftar Properti Villa Saya
          </h1>
          <p className="mt-0.5 text-xs text-pine-muted sm:text-[13px]">
            Kelola data villa, harga sewa per malam, status tayang, dan tanggal
            libur.
          </p>
        </div>

        {/* Kartu Statistik Langsung Tanpa Card Terluar */}
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
          <DashboardStatCard
            label="Total Villa"
            value={villas.length}
            helperText="Semua unit terdaftar"
            Icon={Building2}
            tone="teal"
          />
          <DashboardStatCard
            label="Terverifikasi"
            value={approvedCount}
            helperText="Sudah disetujui admin"
            Icon={CheckCircle2}
            tone="teal"
          />
          <DashboardStatCard
            label="Menunggu Konfirmasi"
            value={pendingCount}
            helperText="Sedang diperiksa admin"
            Icon={Clock}
            tone="amber"
          />
          <DashboardStatCard
            label="Villa Aktif"
            value={activeCount}
            helperText="Bisa dipesan oleh tamu"
            Icon={Users}
            tone="blue"
          />
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2].map((n) => (
              <div
                key={n}
                className="h-36 animate-pulse rounded-xl border border-border-soft bg-surface-page/60"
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
              Gagal Memuat Daftar Villa
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-4 inline-flex h-9 items-center justify-center rounded-lg bg-teal-primary px-4 text-xs font-semibold text-white hover:bg-teal-hover"
            >
              Coba Lagi
            </button>
          </div>
        ) : villas.length === 0 ? (
          <div className="rounded-xl border border-border-soft bg-white p-10 text-center">
            <Building2
              aria-hidden="true"
              className="mx-auto h-9 w-9 text-teal-primary"
            />
            <h2 className="mt-3 text-base font-bold text-pine-dark">
              Belum Ada Villa Terdaftar
            </h2>
            <p className="mx-auto mt-1 max-w-md text-xs text-pine-muted">
              Tambahkan villa pertama Anda lengkap dengan foto dan fasilitas
              agar mulai menerima pesanan tamu.
            </p>
            <div className="mt-5 flex justify-center">
              {isVerifiedOwner ? (
                <button
                  type="button"
                  onClick={handleOpenCreate}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-teal-primary px-4 text-xs font-semibold text-white hover:bg-teal-hover"
                >
                  <Plus aria-hidden="true" className="h-4 w-4" />
                  <span>Tambah Villa Pertama</span>
                </button>
              ) : (
                <Link
                  href="/owner/verification"
                  className="inline-flex h-9 items-center justify-center rounded-lg bg-teal-primary px-4 text-xs font-semibold text-white hover:bg-teal-hover"
                >
                  Verifikasi Akun Owner Terlebih Dahulu
                </Link>
              )}
            </div>
          </div>
        ) : (
          <DashboardTableCard
            stackedFilters
            totalFilteredCount={filteredVillas.length}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            searchPlaceholder="Cari nama atau alamat villa..."
            filterTabs={[
              { value: "ALL", label: "Semua", count: villas.length },
              {
                value: "APPROVED",
                label: "Terverifikasi",
                count: approvedCount,
              },
              {
                value: "PENDING",
                label: "Menunggu Konfirmasi",
                count: pendingCount,
              },
              { value: "ACTIVE", label: "Aktif", count: activeCount },
            ]}
            activeFilter={statusFilter}
            onFilterChange={setStatusFilter}
            toolbarActions={
              <>
                {/* Tombol Reload Tanpa Kotak/Border */}
                <button
                  type="button"
                  onClick={() => refetch()}
                  disabled={isFetching}
                  title="Segarkan data"
                  aria-label="Segarkan data"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-pine-muted transition-colors hover:bg-surface-page hover:text-pine-dark focus-visible:outline-2 focus-visible:outline-teal-primary disabled:opacity-60"
                >
                  <RefreshCw
                    aria-hidden="true"
                    strokeWidth={1.75}
                    className={`h-4 w-4 ${isFetching ? "animate-spin text-teal-primary" : ""
                      }`}
                  />
                </button>

                <button
                  type="button"
                  onClick={handleExportExcel}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-soft bg-white px-3 text-xs font-medium text-pine-dark transition-colors hover:bg-surface-page focus-visible:outline-2 focus-visible:outline-teal-primary"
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
                  onClick={handleOpenCreate}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-teal-primary px-3.5 text-xs font-semibold text-white transition-colors hover:bg-teal-hover focus-visible:outline-2 focus-visible:outline-teal-primary"
                >
                  <Plus
                    aria-hidden="true"
                    strokeWidth={2}
                    className="h-3.5 w-3.5"
                  />
                  <span>Tambah Villa</span>
                </button>
              </>
            }
            page={page}
            pageSize={pageSize}
            onPageChange={setPage}
          >
            {pagedVillas.length === 0 ? (
              <div className="p-8 text-center text-xs text-pine-muted">
                Tidak ada villa yang cocok dengan pencarian atau filter Anda.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-[13px]">
                  <thead>
                    <tr className="border-b border-border-soft bg-surface-page/70 text-xs font-medium text-pine-muted">
                      <th className="px-4 py-3 sm:px-5">Properti Villa</th>
                      <th className="px-4 py-3 sm:px-5">Kapasitas</th>
                      <th className="px-4 py-3 sm:px-5">Tarif / Malam</th>
                      <th className="px-4 py-3 sm:px-5">Status</th>
                      <th className="px-4 py-3 text-right sm:px-5">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-soft">
                    {pagedVillas.map((villa) => {
                      const coverPhoto =
                        villa.photos.find((p) => p.isThumbnail) ??
                        villa.photos[0];
                      const statusMeta = getUnifiedVillaStatus(villa);

                      return (
                        <tr
                          key={villa.id}
                          className="transition-colors hover:bg-surface-page/70"
                        >
                          <td className="px-4 py-3.5 sm:px-5">
                            <div className="flex items-center gap-3">
                              {coverPhoto ? (
                                <img
                                  src={coverPhoto.photoUrl}
                                  alt={`Foto ${villa.name}`}
                                  width={64}
                                  height={48}
                                  className="h-12 w-16 shrink-0 rounded-lg border border-border-soft object-cover"
                                />
                              ) : (
                                <div className="flex h-12 w-16 shrink-0 items-center justify-center rounded-lg border border-border-soft bg-surface-page text-[11px] text-pine-muted">
                                  No Foto
                                </div>
                              )}
                              <div className="min-w-0">
                                <p className="truncate font-semibold text-pine-dark">
                                  {villa.name}
                                </p>
                                <p className="line-clamp-1 text-xs text-pine-muted">
                                  {villa.address}
                                </p>
                                {villa.verificationStatus === "REJECTED" &&
                                  villa.rejectionReason && (
                                    <p className="mt-0.5 text-[11px] font-medium text-rose-700">
                                      Catatan Admin: {villa.rejectionReason}
                                    </p>
                                  )}
                              </div>
                            </div>
                          </td>

                          <td className="px-4 py-3.5 text-xs text-pine-muted sm:px-5">
                            <div className="flex items-center gap-1.5">
                              <Users
                                aria-hidden="true"
                                strokeWidth={1.75}
                                className="h-3.5 w-3.5"
                              />
                              <span>{villa.guestCapacity} tamu</span>
                            </div>
                            <div className="mt-1 flex items-center gap-1.5">
                              <BedDouble
                                aria-hidden="true"
                                strokeWidth={1.75}
                                className="h-3.5 w-3.5"
                              />
                              <span>
                                {villa.bedroomCount} KT · {villa.bathroomCount}{" "}
                                KM
                              </span>
                            </div>
                          </td>

                          <td className="px-4 py-3.5 font-semibold text-terracotta-accent tabular-nums sm:px-5">
                            {formatRupiah(villa.pricePerNight)}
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

                          <td className="px-4 py-3.5 sm:px-5">
                            <VillaRowActions
                              villa={villa}
                              isUpdating={updateVillaMutation.isPending}
                              onEdit={handleOpenEdit}
                              onOpenBlockedDates={setBlockedModalVilla}
                              onToggleOperational={handleToggleOperational}
                            />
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

      <OwnerVillaFormModal
        isOpen={isFormOpen}
        editingVilla={editingVilla}
        onClose={() => setIsFormOpen(false)}
      />

      <OwnerBlockedDatesModal
        villa={blockedModalVilla}
        onClose={() => setBlockedModalVilla(null)}
      />
    </>
  );
}