"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FileText,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { useToast } from "@/presentation/components/toast-provider";
import { DashboardPageHeader } from "@/presentation/modules/dashboard/components/dashboard-shell";
import { DashboardStatCard } from "@/presentation/modules/dashboard/components/dashboard-stat-card";
import { DashboardTableCard } from "@/presentation/modules/dashboard/components/dashboard-table-card";
import {
  AdminOwnerApplicationItem,
  useAdminOwnerApplications,
  useReviewOwnerApplication,
} from "../hooks/use-admin-portal";

function formatShortDate(dateInput: string) {
  return new Date(dateInput).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function AdminVerificationsView() {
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

  const [rejectTarget, setRejectTarget] =
    useState<AdminOwnerApplicationItem | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setRejectTarget(null);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  const filtered = useMemo(() => {
    return applications.filter((app) => {
      const matchesStatus =
        statusFilter === "ALL" || app.status === statusFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        app.fullName.toLowerCase().includes(q) ||
        app.identityNumber.toLowerCase().includes(q) ||
        app.applicant.email.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [applications, searchQuery, statusFilter]);

  const pageSize = 8;
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  async function handleApprove(app: AdminOwnerApplicationItem) {
    try {
      await reviewMutation.mutateAsync({
        applicationId: app.id,
        decision: "APPROVED",
      });
      toast.success(
        "Pengajuan Owner disetujui",
        `Akun ${app.fullName} kini memiliki peran Pemilik Villa.`
      );
    } catch (err) {
      toast.error(
        "Gagal menyetujui pengajuan",
        err instanceof Error ? err.message : "Terjadi kesalahan."
      );
    }
  }

  async function handleConfirmReject(e: React.FormEvent) {
    e.preventDefault();
    if (!rejectTarget) return;
    if (rejectionReason.trim().length < 5) {
      toast.error(
        "Alasan penolakan terlalu singkat",
        "Tuliskan minimal 5 karakter agar pemohon dapat memperbaiki dokumen."
      );
      return;
    }

    try {
      await reviewMutation.mutateAsync({
        applicationId: rejectTarget.id,
        decision: "REJECTED",
        rejectionReason: rejectionReason.trim(),
      });
      toast.info(
        "Pengajuan Owner ditolak",
        "Catatan penolakan telah dikirimkan ke akun pemohon."
      );
      setRejectTarget(null);
      setRejectionReason("");
    } catch (err) {
      toast.error(
        "Gagal menolak pengajuan",
        err instanceof Error ? err.message : "Terjadi kesalahan."
      );
    }
  }

  const pendingCount = applications.filter((a) => a.status === "PENDING").length;
  const approvedCount = applications.filter((a) => a.status === "APPROVED").length;
  const rejectedCount = applications.filter((a) => a.status === "REJECTED").length;

  return (
    <>
      <DashboardPageHeader
        breadcrumbs={["Panel Admin", "Verifikasi Owner"]}
        title="Verifikasi Identitas Pemilik Villa"
        description="Periksa keabsahan dokumen identitas (KTP, NPWP, Akta Properti) sebelum memberikan hak akses Owner."
        onRefresh={() => refetch()}
        isRefreshing={isFetching}
      />

      <main className="mx-auto max-w-[1320px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <DashboardStatCard
            label="Total Pengajuan"
            value={applications.length}
            helperText="Seluruh riwayat pengajuan KYC"
            Icon={ShieldCheck}
            tone="teal"
          />
          <DashboardStatCard
            label="Menunggu Tinjauan"
            value={pendingCount}
            helperText="Perlu keputusan verifikasi"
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
            helperText="Dokumen tidak memenuhi syarat"
            Icon={XCircle}
            tone="terracotta"
          />
        </div>

        {isLoading ? (
          <div className="h-64 animate-pulse rounded-xl border border-border-soft bg-white" />
        ) : isError ? (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-white p-6 text-center"
          >
            <AlertCircle
              aria-hidden="true"
              className="mx-auto h-8 w-8 text-red-700"
            />
            <p className="mt-2 text-base font-bold text-pine-dark">
              Gagal Memuat Data Verifikasi Owner
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-teal-primary px-5 text-sm font-semibold text-white hover:bg-teal-hover"
            >
              Coba Lagi
            </button>
          </div>
        ) : (
          <DashboardTableCard
            title="Daftar Pengajuan Verifikasi Owner"
            subtitle="Tinjau berkas lampiran dan tentukan keputusan persetujuan"
            totalFilteredCount={filtered.length}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            searchPlaceholder="Cari nama lengkap, NIK, atau email..."
            filterTabs={[
              { value: "ALL", label: "Semua", count: applications.length },
              { value: "PENDING", label: "Menunggu", count: pendingCount },
              { value: "APPROVED", label: "Disetujui", count: approvedCount },
              { value: "REJECTED", label: "Ditolak", count: rejectedCount },
            ]}
            activeFilter={statusFilter}
            onFilterChange={setStatusFilter}
            page={page}
            pageSize={pageSize}
            onPageChange={setPage}
          >
            {paged.length === 0 ? (
              <div className="p-8 text-center text-sm text-pine-muted">
                Tidak ada pengajuan verifikasi Owner pada kategori ini.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-border-soft bg-surface-page text-xs font-semibold tracking-wider text-pine-muted uppercase">
                      <th className="px-5 py-3.5">Pemohon</th>
                      <th className="px-5 py-3.5">Nomor Identitas</th>
                      <th className="px-5 py-3.5">Dokumen Lampiran</th>
                      <th className="px-5 py-3.5">Tanggal Ajuan</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Keputusan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-soft">
                    {paged.map((app) => (
                      <tr
                        key={app.id}
                        className="transition-colors hover:bg-teal-mist/50"
                      >
                        <td className="px-5 py-4">
                          <p className="font-bold text-pine-dark">
                            {app.fullName}
                          </p>
                          <p className="text-xs text-pine-muted">
                            {app.applicant.email}
                          </p>
                        </td>
                        <td className="px-5 py-4 font-mono text-xs text-pine-dark">
                          {app.identityNumber}
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex flex-wrap gap-1.5">
                            {app.documents.map((doc) => (
                              <a
                                key={doc.id}
                                href={doc.fileUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-border-soft bg-surface-page px-2.5 text-xs font-semibold text-teal-primary hover:bg-teal-tint"
                              >
                                <FileText
                                  aria-hidden="true"
                                  className="h-3.5 w-3.5"
                                />
                                <span>{doc.documentType}</span>
                              </a>
                            ))}
                          </div>
                        </td>
                        <td className="px-5 py-4 text-xs text-pine-muted">
                          {formatShortDate(app.createdAt)}
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                              app.status === "APPROVED"
                                ? "bg-teal-tint text-teal-primary"
                                : app.status === "PENDING"
                                ? "bg-amber-100 text-amber-900"
                                : "bg-red-100 text-red-800"
                            }`}
                          >
                            {app.status === "APPROVED"
                              ? "Disetujui"
                              : app.status === "PENDING"
                              ? "Menunggu"
                              : "Ditolak"}
                          </span>
                          {app.rejectionReason && (
                            <p className="mt-1 max-w-xs text-xs text-red-700">
                              {app.rejectionReason}
                            </p>
                          )}
                        </td>
                        <td className="px-5 py-4 text-right">
                          {app.status === "PENDING" ? (
                            <div className="inline-flex flex-wrap justify-end gap-2">
                              <button
                                type="button"
                                disabled={reviewMutation.isPending}
                                onClick={() => handleApprove(app)}
                                className="inline-flex min-h-[40px] items-center rounded-lg bg-teal-primary px-3.5 text-xs font-semibold text-white hover:bg-teal-hover disabled:opacity-60"
                              >
                                Setujui
                              </button>
                              <button
                                type="button"
                                disabled={reviewMutation.isPending}
                                onClick={() => {
                                  setRejectTarget(app);
                                  setRejectionReason("");
                                }}
                                className="inline-flex min-h-[40px] items-center rounded-lg border border-red-200 bg-red-50 px-3.5 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-60"
                              >
                                Tolak
                              </button>
                            </div>
                          ) : (
                            <span className="text-xs text-pine-muted">
                              Sudah diproses
                            </span>
                          )}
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

      {/* Modal Alasan Penolakan Verifikasi Owner */}
      {rejectTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reject-owner-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-pine-dark/50 p-4"
        >
          <form
            onSubmit={handleConfirmReject}
            className="w-full max-w-md rounded-xl border border-border-soft bg-white p-6 shadow-xl"
          >
            <h2
              id="reject-owner-modal-title"
              className="text-lg font-bold text-pine-dark"
            >
              Tolak Pengajuan Owner
            </h2>
            <p className="mt-1 text-xs text-pine-muted">
              Pemohon: <strong>{rejectTarget.fullName}</strong> (
              {rejectTarget.applicant.email})
            </p>

            <div className="mt-4">
              <label
                htmlFor="owner-rejection-reason"
                className="block text-xs font-semibold text-pine-dark"
              >
                Alasan Penolakan (Wajib)
              </label>
              <textarea
                id="owner-rejection-reason"
                rows={3}
                required
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Contoh: Foto KTP buram atau nomor identitas tidak sesuai nama akun."
                className="mt-1.5 w-full rounded-lg border border-border-soft bg-surface-page p-3 text-sm text-pine-dark focus:border-teal-primary focus:bg-white focus:outline-none"
              />
            </div>

            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setRejectTarget(null)}
                className="inline-flex min-h-[44px] items-center rounded-lg border border-border-soft px-4 text-sm font-semibold text-pine-dark hover:bg-teal-mist"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={reviewMutation.isPending}
                className="inline-flex min-h-[44px] items-center rounded-lg bg-red-700 px-4 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-60"
              >
                Kirim Penolakan
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}