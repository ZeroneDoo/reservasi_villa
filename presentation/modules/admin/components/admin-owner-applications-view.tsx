"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
  Eye,
  FileSpreadsheet,
  FileText,
  ShieldCheck,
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
  AdminOwnerApplicationItem,
  useAdminOwnerApplications,
  useReviewOwnerApplication,
} from "../hooks/use-admin-portal";
import type { OwnerDocumentType } from "@/src/generated/prisma/enums";

function formatShortDate(dateInput: string) {
  return new Date(dateInput).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getDocTypeLabel(type: OwnerDocumentType) {
  switch (type) {
    case "KTP":
      return "KTP Pemohon";
    case "NPWP":
      return "NPWP";
    case "PROPERTY_DEED":
      return "Bukti Kepemilikan";
    default:
      return "Dokumen Pendukung";
  }
}

function getApplicationStatusMeta(status: AdminOwnerApplicationItem["status"]) {
  if (status === "APPROVED") {
    return {
      label: "Disetujui",
      badgeClass: "border-teal-primary/20 bg-teal-tint text-teal-primary",
      dotClass: "bg-teal-primary",
    };
  }
  if (status === "REJECTED") {
    return {
      label: "Ditolak",
      badgeClass: "border-rose-200/80 bg-rose-50 text-rose-700",
      dotClass: "bg-rose-500",
    };
  }
  return {
    label: "Menunggu Tinjauan",
    badgeClass: "border-amber-200/80 bg-amber-50 text-amber-800",
    dotClass: "bg-amber-500",
  };
}

function isImageUrl(url: string) {
  return /\.(jpg|jpeg|png|webp|gif)(\?.*)?$/i.test(url);
}

export function AdminOwnerApplicationsView() {
  const toast = useToast();
  const {
    data: applications = [],
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useAdminOwnerApplications();
  const reviewMutation = useReviewOwnerApplication();

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);

  const [selectedApp, setSelectedApp] =
    useState<AdminOwnerApplicationItem | null>(null);
  const [rejectMode, setRejectMode] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");

  useEffect(() => {
    if (!selectedApp) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setSelectedApp(null);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedApp]);

  const filtered = useMemo(() => {
    return applications.filter((item) => {
      const matchesStatus =
        statusFilter === "ALL" || item.status === statusFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        item.fullName.toLowerCase().includes(q) ||
        item.identityNumber.toLowerCase().includes(q) ||
        item.applicant.email.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [applications, searchQuery, statusFilter]);

  const pageSize = 8;
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  function openReviewModal(app: AdminOwnerApplicationItem) {
    setSelectedApp(app);
    setRejectMode(false);
    setRejectionReason(app.rejectionReason || "");
  }

  async function handleDecision(decision: "APPROVED" | "REJECTED") {
    if (!selectedApp) return;
    if (decision === "REJECTED" && rejectionReason.trim().length < 5) {
      toast.error(
        "Alasan penolakan wajib diisi",
        "Tuliskan alasan penolakan minimal 5 karakter agar pemohon dapat memperbaikinya."
      );
      return;
    }

    try {
      await reviewMutation.mutateAsync({
        applicationId: selectedApp.id,
        decision,
        rejectionReason:
          decision === "REJECTED" ? rejectionReason.trim() : undefined,
      });
      toast.success(
        decision === "APPROVED"
          ? "Pengajuan Owner disetujui"
          : "Pengajuan Owner ditolak",
        decision === "APPROVED"
          ? `Akun ${selectedApp.fullName} kini aktif sebagai Owner properti.`
          : `Catatan penolakan telah disimpan untuk ${selectedApp.fullName}.`
      );
      setSelectedApp(null);
    } catch (err) {
      toast.error(
        "Gagal memproses verifikasi",
        err instanceof Error ? err.message : "Terjadi kesalahan."
      );
    }
  }

  function handleExportCsv() {
    exportRowsToCsv(
      "verifikasi-owner-villastay.csv",
      ["Nama Pemohon", "Email", "NIK", "Jumlah Dokumen", "Tanggal Pengajuan", "Status"],
      filtered.map((a) => [
        a.fullName,
        a.applicant.email,
        a.identityNumber,
        a.documents.length,
        formatShortDate(a.createdAt),
        getApplicationStatusMeta(a.status).label,
      ])
    );
  }

  const pendingCount = applications.filter((a) => a.status === "PENDING").length;
  const approvedCount = applications.filter(
    (a) => a.status === "APPROVED"
  ).length;
  const rejectedCount = applications.filter(
    (a) => a.status === "REJECTED"
  ).length;

  return (
    <>
      <DashboardPageHeader
        breadcrumbs={["Panel Admin", "Verifikasi Owner"]}
        title="Verifikasi Identitas Calon Owner"
        description="Periksa keaslian identitas KTP, NPWP, dan dokumen legalitas pemohon sebelum memberikan hak akses pemilik villa."
        onRefresh={() => refetch()}
        isRefreshing={isFetching}
      />

      <main className="mx-auto max-w-[1360px] space-y-5 px-4 py-5 sm:px-6 lg:px-7">
        <DashboardStatGroup title="Ringkasan Verifikasi Owner">
          <DashboardStatCard
            label="Total Pengajuan"
            value={applications.length}
            helperText="Seluruh riwayat pengajuan"
            Icon={ShieldCheck}
            tone="teal"
          />
          <DashboardStatCard
            label="Menunggu Tinjauan"
            value={pendingCount}
            helperText="Perlu keputusan Admin"
            Icon={Clock}
            tone="amber"
          />
          <DashboardStatCard
            label="Disetujui"
            value={approvedCount}
            helperText="Akun telah menjadi Owner"
            Icon={CheckCircle2}
            tone="teal"
          />
          <DashboardStatCard
            label="Ditolak"
            value={rejectedCount}
            helperText="Perlu perbaikan dokumen"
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
              Gagal Memuat Daftar Pengajuan Owner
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
            searchPlaceholder="Cari nama pemohon, NIK, atau email..."
            filterTabs={[
              { value: "ALL", label: "Semua", count: applications.length },
              {
                value: "PENDING",
                label: "Menunggu Tinjauan",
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
                Tidak ada pengajuan verifikasi yang sesuai dengan filter.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-[13px]">
                  <thead>
                    <tr className="border-b border-border-soft bg-surface-page/70 text-xs font-medium text-pine-muted">
                      <th className="px-4 py-3 sm:px-5">Pemohon</th>
                      <th className="px-4 py-3 sm:px-5">Nomor Identitas (NIK)</th>
                      <th className="px-4 py-3 sm:px-5">Lampiran</th>
                      <th className="px-4 py-3 sm:px-5">Tanggal Ajuan</th>
                      <th className="px-4 py-3 sm:px-5">Status</th>
                      <th className="px-4 py-3 text-right sm:px-5">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-soft">
                    {paged.map((app) => {
                      const statusMeta = getApplicationStatusMeta(app.status);
                      return (
                        <tr
                          key={app.id}
                          className="transition-colors hover:bg-surface-page/70"
                        >
                          <td className="px-4 py-3.5 sm:px-5">
                            <p className="font-semibold text-pine-dark">
                              {app.fullName}
                            </p>
                            <p className="text-xs text-pine-muted">
                              {app.applicant.email}
                              {app.applicant.profile?.phoneNumber
                                ? ` · ${app.applicant.profile.phoneNumber}`
                                : ""}
                            </p>
                            {app.status === "REJECTED" && app.rejectionReason && (
                              <p className="mt-0.5 text-[11px] font-medium text-rose-700">
                                Alasan: {app.rejectionReason}
                              </p>
                            )}
                          </td>
                          <td className="px-4 py-3.5 font-mono text-xs text-pine-dark tabular-nums sm:px-5">
                            {app.identityNumber}
                          </td>
                          <td className="px-4 py-3.5 text-xs text-pine-muted sm:px-5">
                            {app.documents.length} berkas
                          </td>
                          <td className="px-4 py-3.5 text-xs text-pine-muted sm:px-5">
                            {formatShortDate(app.createdAt)}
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
                              onClick={() => openReviewModal(app)}
                              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border-soft bg-white px-3 text-xs font-semibold text-pine-dark transition-colors hover:bg-surface-page hover:text-teal-primary focus-visible:outline-2 focus-visible:outline-teal-primary"
                            >
                              <Eye
                                aria-hidden="true"
                                strokeWidth={1.75}
                                className="h-3.5 w-3.5"
                              />
                              <span>
                                {app.status === "PENDING"
                                  ? "Tinjau & Putuskan"
                                  : "Lihat Detail"}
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

      {/* Modal Inspeksi Dokumen & Keputusan Verifikasi Owner */}
      {selectedApp && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="owner-app-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-pine-dark/45 p-4 backdrop-blur-[1px]"
        >
          <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-border-soft bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-border-soft px-5 py-4">
              <div>
                <h2
                  id="owner-app-modal-title"
                  className="text-base font-bold text-pine-dark"
                >
                  Tinjauan Verifikasi Owner
                </h2>
                <p className="text-xs text-pine-muted">
                  Diajukan pada {formatShortDate(selectedApp.createdAt)}
                </p>
              </div>
              <button
                type="button"
                aria-label="Tutup dialog"
                onClick={() => setSelectedApp(null)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-soft text-pine-muted hover:bg-surface-page hover:text-pine-dark"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-5 overflow-y-auto p-5 text-[13px]">
              {/* Profil Pemohon */}
              <div className="grid grid-cols-1 gap-3 rounded-xl border border-border-soft bg-surface-page/60 p-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-pine-muted">Nama Lengkap (KTP)</p>
                  <p className="mt-0.5 font-semibold text-pine-dark">
                    {selectedApp.fullName}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-pine-muted">Nomor Induk Kependudukan</p>
                  <p className="mt-0.5 font-mono font-semibold text-pine-dark tabular-nums">
                    {selectedApp.identityNumber}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-pine-muted">Email Akun</p>
                  <p className="mt-0.5 font-medium text-pine-dark">
                    {selectedApp.applicant.email}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-pine-muted">Nomor WhatsApp / HP</p>
                  <p className="mt-0.5 font-medium text-pine-dark">
                    {selectedApp.applicant.profile?.phoneNumber ||
                      "Belum dicantumkan"}
                  </p>
                </div>
              </div>

              {/* Lampiran Dokumen */}
              <div>
                <h3 className="text-xs font-bold tracking-wider text-pine-muted uppercase">
                  Dokumen Lampiran ({selectedApp.documents.length})
                </h3>
                {selectedApp.documents.length === 0 ? (
                  <p className="mt-2 rounded-lg border border-border-soft p-4 text-xs text-pine-muted">
                    Tidak ada dokumen lampiran yang diunggah.
                  </p>
                ) : (
                  <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {selectedApp.documents.map((doc) => (
                      <div
                        key={doc.id}
                        className="flex flex-col justify-between rounded-xl border border-border-soft bg-white p-3"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="rounded bg-teal-tint px-2 py-0.5 text-[11px] font-semibold text-teal-primary">
                              {getDocTypeLabel(doc.documentType)}
                            </span>
                            <a
                              href={doc.fileUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-semibold text-teal-primary hover:underline"
                            >
                              <span>Buka Berkas</span>
                              <ExternalLink
                                aria-hidden="true"
                                className="h-3 w-3"
                              />
                            </a>
                          </div>
                          <p className="mt-1.5 truncate text-xs font-medium text-pine-dark">
                            {doc.fileName}
                          </p>
                        </div>

                        {isImageUrl(doc.fileUrl) ? (
                          <img
                            src={doc.fileUrl}
                            alt={doc.fileName}
                            className="mt-2.5 h-32 w-full rounded-lg border border-border-soft object-cover"
                          />
                        ) : (
                          <div className="mt-2.5 flex h-24 items-center justify-center gap-2 rounded-lg border border-dashed border-border-soft bg-surface-page text-xs text-pine-muted">
                            <FileText aria-hidden="true" className="h-4 w-4" />
                            <span>Pratinjau Dokumen PDF / Non-Gambar</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Form Alasan Penolakan (Jika Reject Dipilih) */}
              {selectedApp.status === "PENDING" && rejectMode && (
                <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-4">
                  <label
                    htmlFor="owner-rejection-reason"
                    className="block text-xs font-semibold text-rose-900"
                  >
                    Alasan Penolakan Pengajuan (Wajib Diisi)
                  </label>
                  <textarea
                    id="owner-rejection-reason"
                    rows={3}
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    placeholder="Contoh: Foto KTP buram dan nomor NIK tidak terbaca dengan jelas."
                    className="mt-1.5 w-full rounded-lg border border-rose-200 bg-white p-2.5 text-xs text-pine-dark focus:border-teal-primary focus:outline-none"
                  />
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-border-soft bg-surface-page/50 px-5 py-3.5">
              <button
                type="button"
                onClick={() => setSelectedApp(null)}
                className="inline-flex h-9 items-center rounded-lg border border-border-soft bg-white px-4 text-xs font-semibold text-pine-dark hover:bg-surface-page"
              >
                Tutup
              </button>

              {selectedApp.status === "PENDING" && (
                <>
                  {!rejectMode ? (
                    <button
                      type="button"
                      disabled={reviewMutation.isPending}
                      onClick={() => setRejectMode(true)}
                      className="inline-flex h-9 items-center rounded-lg border border-rose-200 bg-rose-50 px-4 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                    >
                      Tolak Pengajuan
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={reviewMutation.isPending}
                      onClick={() => handleDecision("REJECTED")}
                      className="inline-flex h-9 items-center rounded-lg bg-rose-700 px-4 text-xs font-semibold text-white hover:bg-rose-800 disabled:opacity-50"
                    >
                      {reviewMutation.isPending
                        ? "Memproses..."
                        : "Konfirmasi Penolakan"}
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={reviewMutation.isPending}
                    onClick={() => handleDecision("APPROVED")}
                    className="inline-flex h-9 items-center rounded-lg bg-teal-primary px-4 text-xs font-semibold text-white hover:bg-teal-hover disabled:opacity-50"
                  >
                    {reviewMutation.isPending
                      ? "Memproses..."
                      : "Setujui Sebagai Owner"}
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