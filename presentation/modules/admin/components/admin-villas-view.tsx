"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  BedDouble,
  Building2,
  CheckCircle2,
  Clock,
  ExternalLink,
  Eye,
  FileSpreadsheet,
  FileText,
  Users,
  X,
  XCircle,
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
  AdminVillaItem,
  useAdminVillas,
  useModerateVilla,
  VillaDocumentType,
} from "../hooks/use-admin-portal";

function formatRupiah(amount: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function getVillaDocumentLabel(type: VillaDocumentType) {
  switch (type) {
    case "AKTA_JUAL_BELI":
      return "Akta Jual Beli (AJB)";
    case "SHM":
      return "Sertifikat Hak Milik (SHM)";
    case "IMB_PBG":
      return "IMB / PBG";
    case "SURAT_KUASA":
      return "Surat Kuasa Pengelolaan";
    default:
      return "Dokumen Legalitas Lainnya";
  }
}

function getVillaModerationMeta(villa: AdminVillaItem) {
  if (villa.verificationStatus === "REJECTED") {
    return {
      label: "Ditolak",
      badgeClass: "border-rose-200/80 bg-rose-50 text-rose-700",
      dotClass: "bg-rose-500",
    };
  }
  if (villa.verificationStatus === "PENDING") {
    return {
      label: "Menunggu Moderasi",
      badgeClass: "border-amber-200/80 bg-amber-50 text-amber-800",
      dotClass: "bg-amber-500",
    };
  }
  if (villa.operationalStatus === "ACTIVE") {
    return {
      label: "Disetujui · Aktif",
      badgeClass: "border-teal-primary/20 bg-teal-tint text-teal-primary",
      dotClass: "bg-teal-primary",
    };
  }
  return {
    label: "Disetujui · Nonaktif",
    badgeClass: "border-slate-200/80 bg-slate-100 text-slate-600",
    dotClass: "bg-slate-400",
  };
}

function isImageUrl(url: string) {
  return /\.(jpg|jpeg|png|webp|gif)(\?.*)?$/i.test(url);
}

export function AdminVillasView() {
  const toast = useToast();
  const {
    data: villas = [],
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useAdminVillas();
  const moderateMutation = useModerateVilla();

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);

  const [selectedVilla, setSelectedVilla] = useState<AdminVillaItem | null>(
    null
  );
  const [rejectMode, setRejectMode] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");

  useEffect(() => {
    if (!selectedVilla) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setSelectedVilla(null);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedVilla]);

  const filtered = useMemo(() => {
    return villas.filter((v) => {
      const matchesStatus =
        statusFilter === "ALL" || v.verificationStatus === statusFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        v.name.toLowerCase().includes(q) ||
        v.address.toLowerCase().includes(q) ||
        (v.owner.profile?.fullName || v.owner.email)
          .toLowerCase()
          .includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [villas, searchQuery, statusFilter]);

  const pageSize = 8;
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  function openModerationModal(villa: AdminVillaItem) {
    setSelectedVilla(villa);
    setRejectMode(false);
    setRejectionReason(villa.rejectionReason || "");
  }

  async function handleModeration(decision: "APPROVED" | "REJECTED") {
    if (!selectedVilla) return;
    if (decision === "REJECTED" && rejectionReason.trim().length < 5) {
      toast.error(
        "Alasan penolakan wajib diisi",
        "Jelaskan kekurangan foto, deskripsi, atau legalitas villa minimal 5 karakter."
      );
      return;
    }

    try {
      await moderateMutation.mutateAsync({
        villaId: selectedVilla.id,
        decision,
        rejectionReason:
          decision === "REJECTED" ? rejectionReason.trim() : undefined,
      });
      toast.success(
        decision === "APPROVED"
          ? "Villa lolos moderasi"
          : "Pengajuan villa ditolak",
        decision === "APPROVED"
          ? `${selectedVilla.name} kini tayang di katalog publik VillaStay.`
          : `Catatan penolakan dikirim ke pemilik ${selectedVilla.name}.`
      );
      setSelectedVilla(null);
    } catch (err) {
      toast.error(
        "Gagal memoderasi villa",
        err instanceof Error ? err.message : "Terjadi kesalahan."
      );
    }
  }

  function handleExportCsv() {
    exportRowsToCsv(
      "moderasi-villa-villastay.csv",
      ["Nama Villa", "Pemilik", "Alamat", "Tarif Per Malam", "Dokumen Legalitas", "Status"],
      filtered.map((v) => [
        v.name,
        v.owner.profile?.fullName || v.owner.email,
        v.address,
        v.pricePerNight,
        v.documents?.length ?? 0,
        getVillaModerationMeta(v).label,
      ])
    );
  }

  const pendingCount = villas.filter(
    (v) => v.verificationStatus === "PENDING"
  ).length;
  const approvedCount = villas.filter(
    (v) => v.verificationStatus === "APPROVED"
  ).length;
  const rejectedCount = villas.filter(
    (v) => v.verificationStatus === "REJECTED"
  ).length;

  return (
    <>
      <DashboardPageHeader
        breadcrumbs={["Panel Admin", "Moderasi Villa"]}
        title="Moderasi & Kelayakan Listing Villa"
        description="Tinjau foto properti, dokumen legalitas kepemilikan, dan kesesuaian tarif sebelum villa tayang di katalog."
        onRefresh={() => refetch()}
        isRefreshing={isFetching}
      />

      <main className="mx-auto max-w-[1360px] space-y-5 px-4 py-5 sm:px-6 lg:px-7">
        <DashboardStatGroup title="Ringkasan Moderasi Villa">
          <DashboardStatCard
            label="Total Villa"
            value={villas.length}
            helperText="Seluruh unit terdaftar"
            Icon={Building2}
            tone="teal"
          />
          <DashboardStatCard
            label="Menunggu Moderasi"
            value={pendingCount}
            helperText="Perlu tinjauan Admin"
            Icon={Clock}
            tone="amber"
          />
          <DashboardStatCard
            label="Lolos Moderasi"
            value={approvedCount}
            helperText="Layak tayang publik"
            Icon={CheckCircle2}
            tone="teal"
          />
          <DashboardStatCard
            label="Ditolak"
            value={rejectedCount}
            helperText="Perlu revisi dari Owner"
            Icon={XCircle}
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
        ) : (
          <DashboardTableCard
            stackedFilters
            totalFilteredCount={filtered.length}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            searchPlaceholder="Cari nama villa, alamat, atau pemilik..."
            filterTabs={[
              { value: "ALL", label: "Semua", count: villas.length },
              {
                value: "PENDING",
                label: "Menunggu Moderasi",
                count: pendingCount,
              },
              { value: "APPROVED", label: "Disetujui", count: approvedCount },
              { value: "REJECTED", label: "Ditolak", count: rejectedCount },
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
                Tidak ada properti villa yang sesuai dengan filter.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-[13px]">
                  <thead>
                    <tr className="border-b border-border-soft bg-surface-page/70 text-xs font-medium text-pine-muted">
                      <th className="px-4 py-3 sm:px-5">Properti Villa</th>
                      <th className="px-4 py-3 sm:px-5">Pemilik</th>
                      <th className="px-4 py-3 sm:px-5">Kapasitas</th>
                      <th className="px-4 py-3 sm:px-5">Tarif / Malam</th>
                      <th className="px-4 py-3 sm:px-5">Status</th>
                      <th className="px-4 py-3 text-right sm:px-5">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-soft">
                    {paged.map((villa) => {
                      const coverPhoto =
                        villa.photos.find((p) => p.isThumbnail) ??
                        villa.photos[0];
                      const statusMeta = getVillaModerationMeta(villa);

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
                                <p className="mt-0.5 text-[11px] text-pine-muted">
                                  {villa.photos.length} foto ·{" "}
                                  {villa.documents?.length ?? 0} dokumen legalitas
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-4 py-3.5 sm:px-5">
                            <p className="font-medium text-pine-dark">
                              {villa.owner.profile?.fullName || "Owner"}
                            </p>
                            <p className="text-xs text-pine-muted">
                              {villa.owner.email}
                            </p>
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

                          <td className="px-4 py-3.5 text-right sm:px-5">
                            <button
                              type="button"
                              onClick={() => openModerationModal(villa)}
                              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border-soft bg-white px-3 text-xs font-semibold text-pine-dark transition-colors hover:bg-surface-page hover:text-teal-primary focus-visible:outline-2 focus-visible:outline-teal-primary"
                            >
                              <Eye
                                aria-hidden="true"
                                strokeWidth={1.75}
                                className="h-3.5 w-3.5"
                              />
                              <span>
                                {villa.verificationStatus === "PENDING"
                                  ? "Moderasi Villa"
                                  : "Detail Villa"}
                              </span>
                            </button>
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

      {/* Modal Moderasi Kelayakan & Legalitas Villa */}
      {selectedVilla && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="villa-moderation-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-pine-dark/45 p-4 backdrop-blur-[1px]"
        >
          <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-border-soft bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-border-soft px-5 py-4">
              <div>
                <h2
                  id="villa-moderation-modal-title"
                  className="text-base font-bold text-pine-dark"
                >
                  Moderasi Properti: {selectedVilla.name}
                </h2>
                <p className="text-xs text-pine-muted">
                  Pemilik:{" "}
                  {selectedVilla.owner.profile?.fullName ||
                    selectedVilla.owner.email}
                </p>
              </div>
              <button
                type="button"
                aria-label="Tutup dialog"
                onClick={() => setSelectedVilla(null)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-soft text-pine-muted hover:bg-surface-page hover:text-pine-dark"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-5 overflow-y-auto p-5 text-[13px]">
              {/* Galeri Foto Villa */}
              {selectedVilla.photos.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold tracking-wider text-pine-muted uppercase">
                    Galeri Foto ({selectedVilla.photos.length})
                  </h3>
                  <div className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {selectedVilla.photos.map((photo) => (
                      <a
                        key={photo.id}
                        href={photo.photoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group relative overflow-hidden rounded-lg border border-border-soft"
                      >
                        <img
                          src={photo.photoUrl}
                          alt={selectedVilla.name}
                          className="h-24 w-full object-cover transition-transform group-hover:scale-105"
                        />
                        {photo.isThumbnail && (
                          <span className="absolute bottom-1 left-1 rounded bg-pine-dark/80 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                            Utama
                          </span>
                        )}
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Informasi & Spesifikasi */}
              <div className="grid grid-cols-1 gap-3 rounded-xl border border-border-soft bg-surface-page/60 p-4 sm:grid-cols-3">
                <div>
                  <p className="text-xs text-pine-muted">Tarif Sewa / Malam</p>
                  <p className="mt-0.5 font-bold text-terracotta-accent tabular-nums">
                    {formatRupiah(selectedVilla.pricePerNight)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-pine-muted">Kapasitas & Kamar</p>
                  <p className="mt-0.5 font-semibold text-pine-dark">
                    {selectedVilla.guestCapacity} Tamu ·{" "}
                    {selectedVilla.bedroomCount} KT ·{" "}
                    {selectedVilla.bathroomCount} KM
                  </p>
                </div>
                <div>
                  <p className="text-xs text-pine-muted">Fasilitas Terdaftar</p>
                  <p className="mt-0.5 font-semibold text-pine-dark">
                    {selectedVilla.facilitiesCount} fasilitas
                  </p>
                </div>
                <div className="sm:col-span-3">
                  <p className="text-xs text-pine-muted">Alamat Lengkap</p>
                  <p className="mt-0.5 font-medium text-pine-dark">
                    {selectedVilla.address}
                  </p>
                </div>
                {selectedVilla.description && (
                  <div className="sm:col-span-3">
                    <p className="text-xs text-pine-muted">Deskripsi Properti</p>
                    <p className="mt-0.5 leading-relaxed text-pine-dark">
                      {selectedVilla.description}
                    </p>
                  </div>
                )}
              </div>

              {/* Dokumen Legalitas & Akta Properti */}
              <div>
                <h3 className="text-xs font-bold tracking-wider text-pine-muted uppercase">
                  Dokumen Legalitas & Akta Properti (
                  {selectedVilla.documents?.length ?? 0})
                </h3>
                {!selectedVilla.documents ||
                selectedVilla.documents.length === 0 ? (
                  <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                    Pemilik belum melampirkan akta atau sertifikat properti.
                  </p>
                ) : (
                  <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {selectedVilla.documents.map((doc) => (
                      <div
                        key={doc.id}
                        className="rounded-xl border border-border-soft bg-white p-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded bg-teal-tint px-2 py-0.5 text-[11px] font-semibold text-teal-primary">
                            {getVillaDocumentLabel(doc.documentType)}
                          </span>
                          <a
                            href={doc.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-teal-primary hover:underline"
                          >
                            <span>Buka</span>
                            <ExternalLink
                              aria-hidden="true"
                              className="h-3 w-3"
                            />
                          </a>
                        </div>
                        <p className="mt-1.5 truncate text-xs font-semibold text-pine-dark">
                          {doc.fileName}
                        </p>
                        {doc.documentNumber && (
                          <p className="mt-0.5 font-mono text-[11px] text-pine-muted">
                            No. Dokumen: {doc.documentNumber}
                          </p>
                        )}
                        {isImageUrl(doc.fileUrl) ? (
                          <img
                            src={doc.fileUrl}
                            alt={doc.fileName}
                            className="mt-2 h-28 w-full rounded-lg border border-border-soft object-cover"
                          />
                        ) : (
                          <div className="mt-2 flex h-20 items-center justify-center gap-1.5 rounded-lg border border-dashed border-border-soft bg-surface-page text-xs text-pine-muted">
                            <FileText aria-hidden="true" className="h-4 w-4" />
                            <span>Berkas Dokumen (PDF)</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {selectedVilla.verificationStatus === "PENDING" && rejectMode && (
                <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-4">
                  <label
                    htmlFor="villa-rejection-reason"
                    className="block text-xs font-semibold text-rose-900"
                  >
                    Catatan Penolakan Villa (Wajib Diisi)
                  </label>
                  <textarea
                    id="villa-rejection-reason"
                    rows={3}
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    placeholder="Contoh: Lampirkan scan SHM atau IMB/PBG yang terbaca jelas serta minimal 3 foto interior."
                    className="mt-1.5 w-full rounded-lg border border-rose-200 bg-white p-2.5 text-xs text-pine-dark focus:border-teal-primary focus:outline-none"
                  />
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-border-soft bg-surface-page/50 px-5 py-3.5">
              <button
                type="button"
                onClick={() => setSelectedVilla(null)}
                className="inline-flex h-9 items-center rounded-lg border border-border-soft bg-white px-4 text-xs font-semibold text-pine-dark hover:bg-surface-page"
              >
                Tutup
              </button>

              {selectedVilla.verificationStatus === "PENDING" && (
                <>
                  {!rejectMode ? (
                    <button
                      type="button"
                      disabled={moderateMutation.isPending}
                      onClick={() => setRejectMode(true)}
                      className="inline-flex h-9 items-center rounded-lg border border-rose-200 bg-rose-50 px-4 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                    >
                      Tolak Villa
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={moderateMutation.isPending}
                      onClick={() => handleModeration("REJECTED")}
                      className="inline-flex h-9 items-center rounded-lg bg-rose-700 px-4 text-xs font-semibold text-white hover:bg-rose-800 disabled:opacity-50"
                    >
                      {moderateMutation.isPending
                        ? "Memproses..."
                        : "Konfirmasi Penolakan"}
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={moderateMutation.isPending}
                    onClick={() => handleModeration("APPROVED")}
                    className="inline-flex h-9 items-center rounded-lg bg-teal-primary px-4 text-xs font-semibold text-white hover:bg-teal-hover disabled:opacity-50"
                  >
                    {moderateMutation.isPending
                      ? "Memproses..."
                      : "Setujui & Tayangkan"}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}