"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Building2,
  CalendarCheck,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Download,
  ExternalLink,
  Eye,
  MoreHorizontal,
  RefreshCw,
  X,
  XCircle,
} from "lucide-react";
import { useToast } from "@/presentation/components/toast-provider";
import { DashboardStatCard } from "@/presentation/modules/dashboard/components/dashboard-stat-card";
import {
  DashboardTableCard,
  exportRowsToCsv,
} from "@/presentation/modules/dashboard/components/dashboard-table-card";
import {
  OwnerSurveyItem,
  useApproveOwnerSurvey,
  useOwnerSurveys,
  useRejectOwnerSurvey,
} from "../hooks/use-owner-portal";

const SURVEY_STATUS_META: Record<
  OwnerSurveyItem["status"],
  { label: string; badgeClass: string }
> = {
  PENDING: {
    label: "Menunggu Konfirmasi",
    badgeClass: "border-amber-200/80 bg-amber-50 text-amber-800",
  },
  APPROVED: {
    label: "Disetujui",
    badgeClass: "border-teal-primary/20 bg-teal-tint text-teal-primary",
  },
  REJECTED: {
    label: "Ditolak",
    badgeClass: "border-rose-200/80 bg-rose-50 text-rose-700",
  },
  COMPLETED: {
    label: "Selesai",
    badgeClass: "border-border-soft bg-teal-mist text-pine-dark",
  },
  CANCELLED: {
    label: "Dibatalkan",
    badgeClass: "border-slate-200/80 bg-slate-100 text-slate-600",
  },
};

function formatSurveyDate(dateInput: string) {
  return new Date(dateInput).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function OwnerSurveysView() {
  const toast = useToast();
  const {
    data: surveys = [],
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useOwnerSurveys();
  const approveMutation = useApproveOwnerSurvey();
  const rejectMutation = useRejectOwnerSurvey();

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [page, setPage] = useState(1);

  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [detailSurvey, setDetailSurvey] = useState<OwnerSurveyItem | null>(
    null
  );
  const [rejectingSurvey, setRejectingSurvey] =
    useState<OwnerSurveyItem | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");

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

  const filteredSurveys = useMemo(() => {
    return surveys.filter((s) => {
      const matchesStatus =
        statusFilter === "ALL" || s.status === statusFilter;
      const q = searchQuery.trim().toLowerCase();
      const customerName = s.customer.profile?.fullName || s.customer.email;
      const matchesQuery =
        !q ||
        s.villa.name.toLowerCase().includes(q) ||
        customerName.toLowerCase().includes(q) ||
        s.customer.email.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [surveys, searchQuery, statusFilter]);

  const pageSize = 8;
  const pagedSurveys = filteredSurveys.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  const pendingCount = surveys.filter((s) => s.status === "PENDING").length;
  const approvedCount = surveys.filter((s) => s.status === "APPROVED").length;
  const rejectedCount = surveys.filter((s) => s.status === "REJECTED").length;
  const completedCount = surveys.filter((s) => s.status === "COMPLETED").length;

  async function handleApprove(surveyId: string) {
    try {
      await approveMutation.mutateAsync(surveyId);
      toast.success(
        "Jadwal survey disetujui",
        "Slot kunjungan pada tanggal tersebut kini dikunci untuk calon penyewa."
      );
    } catch (err) {
      toast.error(
        "Tidak dapat menyetujui jadwal",
        err instanceof Error
          ? err.message
          : "Sudah ada jadwal survey lain pada tanggal yang sama."
      );
    }
  }

  async function handleConfirmReject(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!rejectingSurvey) return;

    try {
      await rejectMutation.mutateAsync({
        surveyId: rejectingSurvey.id,
        rejectionReason: rejectionReason.trim(),
      });
      toast.success(
        "Jadwal survey ditolak",
        "Alasan penolakan telah dikirimkan kepada calon penyewa."
      );
      setRejectingSurvey(null);
      setRejectionReason("");
    } catch (err) {
      toast.error(
        "Gagal menolak jadwal survey",
        err instanceof Error ? err.message : "Terjadi kesalahan."
      );
    }
  }

  function handleExportCsv() {
    exportRowsToCsv(
      "jadwal-survey-owner.csv",
      [
        "Nama Villa",
        "Pemohon",
        "Email",
        "No. Telepon",
        "Tanggal Survey",
        "Jam Kunjungan",
        "Status",
        "Catatan",
      ],
      filteredSurveys.map((s) => [
        s.villa.name,
        s.customer.profile?.fullName || s.customer.email,
        s.customer.email,
        s.customer.profile?.phoneNumber || "-",
        formatSurveyDate(s.surveyDate),
        `${s.startTime} - ${s.endTime}`,
        SURVEY_STATUS_META[s.status]?.label || s.status,
        s.notes || "-",
      ])
    );
  }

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
          <span className="font-semibold text-pine-dark">Jadwal Survey</span>
        </nav>
        <h1 className="mt-1 text-xl font-bold tracking-tight text-pine-dark sm:text-2xl">
          Permintaan Survey Lokasi
        </h1>
        <p className="mt-1 text-xs text-pine-muted sm:text-sm">
          Konfirmasi permintaan kunjungan calon penyewa. Satu tanggal hanya
          dapat disetujui untuk satu kunjungan pada properti yang sama.
        </p>
      </div>

      {/* 4 Kartu Statistik Tanpa Pembungkus Luar */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardStatCard
          label="Total Permintaan"
          value={surveys.length}
          helperText="Seluruh pengajuan survey masuk"
          Icon={CalendarCheck}
          tone="teal"
        />
        <DashboardStatCard
          label="Menunggu Konfirmasi"
          value={pendingCount}
          helperText="Perlu persetujuan Anda"
          Icon={Clock}
          tone="amber"
        />
        <DashboardStatCard
          label="Disetujui"
          value={approvedCount}
          helperText="Jadwal kunjungan terkonfirmasi"
          Icon={CheckCircle2}
          tone="teal"
        />
        <DashboardStatCard
          label="Ditolak"
          value={rejectedCount}
          helperText="Jadwal tidak tersedia"
          Icon={XCircle}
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
            Gagal Memuat Jadwal Survey
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-4 inline-flex h-9 items-center justify-center rounded-lg bg-teal-primary px-4 text-xs font-semibold text-white hover:bg-teal-hover"
          >
            Muat Ulang
          </button>
        </div>
      ) : surveys.length === 0 ? (
        <div className="rounded-xl border border-border-soft bg-white p-10 text-center">
          <CalendarCheck
            aria-hidden="true"
            className="mx-auto h-10 w-10 text-teal-primary"
          />
          <h2 className="mt-3 text-base font-bold text-pine-dark">
            Belum Ada Permintaan Survey Lokasi
          </h2>
          <p className="mx-auto mt-1 max-w-md text-xs text-pine-muted sm:text-sm">
            Permintaan kunjungan lokasi dari calon penyewa di halaman detail
            villa akan muncul secara otomatis di daftar ini.
          </p>
        </div>
      ) : (
        <div ref={menuContainerRef}>
          <DashboardTableCard
            stackedFilters
            totalFilteredCount={filteredSurveys.length}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            searchPlaceholder="Cari nama villa atau pemohon survey..."
            filterTabs={[
              { value: "ALL", label: "Semua", count: surveys.length },
              {
                value: "PENDING",
                label: "Menunggu Konfirmasi",
                count: pendingCount,
              },
              { value: "APPROVED", label: "Disetujui", count: approvedCount },
              { value: "REJECTED", label: "Ditolak", count: rejectedCount },
              { value: "COMPLETED", label: "Selesai", count: completedCount },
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
                  aria-label="Segarkan data survey"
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
            {pagedSurveys.length === 0 ? (
              <div className="p-8 text-center text-xs text-pine-muted">
                Tidak ada jadwal survey yang cocok dengan pencarian atau filter
                Anda.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-[13px]">
                  <thead>
                    <tr className="border-b border-border-soft bg-surface-page/70 text-xs font-medium text-pine-muted">
                      <th className="px-4 py-3 sm:px-5">Calon Penyewa</th>
                      <th className="px-4 py-3 sm:px-5">Properti Villa</th>
                      <th className="px-4 py-3 sm:px-5">Jadwal Kunjungan</th>
                      <th className="px-4 py-3 sm:px-5">Catatan</th>
                      <th className="px-4 py-3 sm:px-5">Status</th>
                      <th className="px-4 py-3 text-right sm:px-5">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-soft">
                    {pagedSurveys.map((survey) => {
                      const customerName =
                        survey.customer.profile?.fullName ||
                        survey.customer.email;
                      const initial = customerName.charAt(0).toUpperCase();
                      const statusMeta = SURVEY_STATUS_META[survey.status];

                      return (
                        <tr
                          key={survey.id}
                          className="transition-colors hover:bg-surface-page/70"
                        >
                          <td className="px-4 py-3.5 sm:px-5">
                            <div className="flex items-center gap-2.5">
                              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal-tint text-xs font-bold text-teal-primary">
                                {initial}
                              </span>
                              <div className="min-w-0">
                                <p className="truncate font-semibold text-pine-dark">
                                  {customerName}
                                </p>
                                <p className="truncate text-[11px] text-pine-muted">
                                  {survey.customer.profile?.phoneNumber ||
                                    survey.customer.email}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-4 py-3.5 sm:px-5">
                            <p className="font-medium text-pine-dark">
                              {survey.villa.name}
                            </p>
                            <p className="line-clamp-1 text-[11px] text-pine-muted">
                              {survey.villa.address}
                            </p>
                          </td>

                          <td className="px-4 py-3.5 text-xs sm:px-5">
                            <p className="font-semibold text-pine-dark">
                              {formatSurveyDate(survey.surveyDate)}
                            </p>
                            <p className="mt-0.5 text-pine-muted tabular-nums">
                              {survey.startTime} – {survey.endTime} WIB
                            </p>
                          </td>

                          <td className="max-w-[220px] px-4 py-3.5 text-xs text-pine-muted sm:px-5">
                            {survey.status === "REJECTED" &&
                            survey.rejectionReason ? (
                              <span className="line-clamp-2 text-rose-700">
                                Ditolak: {survey.rejectionReason}
                              </span>
                            ) : survey.notes ? (
                              <span className="line-clamp-2">
                                {survey.notes}
                              </span>
                            ) : (
                              <span>—</span>
                            )}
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
                              {survey.status === "PENDING" ? (
                                <>
                                  <button
                                    type="button"
                                    disabled={approveMutation.isPending}
                                    onClick={() => handleApprove(survey.id)}
                                    title="Setujui Jadwal Survey"
                                    aria-label={`Setujui survey ${customerName}`}
                                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-teal-primary text-white transition-colors hover:bg-teal-hover disabled:opacity-50"
                                  >
                                    <Check
                                      aria-hidden="true"
                                      className="h-4 w-4"
                                    />
                                  </button>

                                  <button
                                    type="button"
                                    disabled={rejectMutation.isPending}
                                    onClick={() => {
                                      setRejectingSurvey(survey);
                                      setRejectionReason("");
                                    }}
                                    title="Tolak Jadwal Survey"
                                    aria-label={`Tolak survey ${customerName}`}
                                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-700 transition-colors hover:bg-rose-100 disabled:opacity-50"
                                  >
                                    <X
                                      aria-hidden="true"
                                      className="h-4 w-4"
                                    />
                                  </button>
                                </>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setDetailSurvey(survey)}
                                  title="Lihat Detail Survey"
                                  aria-label={`Lihat detail survey ${customerName}`}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-soft bg-white text-pine-dark transition-colors hover:bg-teal-mist hover:text-teal-primary"
                                >
                                  <Eye
                                    aria-hidden="true"
                                    className="h-3.5 w-3.5"
                                  />
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() =>
                                  setOpenMenuId((prev) =>
                                    prev === survey.id ? null : survey.id
                                  )
                                }
                                aria-label="Menu opsi lainnya"
                                aria-expanded={openMenuId === survey.id}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-soft bg-white text-pine-muted transition-colors hover:bg-surface-page hover:text-pine-dark"
                              >
                                <MoreHorizontal
                                  aria-hidden="true"
                                  className="h-4 w-4"
                                />
                              </button>

                              {openMenuId === survey.id && (
                                <div
                                  role="menu"
                                  className="absolute top-9 right-0 z-30 w-48 rounded-xl border border-border-soft bg-white py-1.5 text-left shadow-lg"
                                >
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setDetailSurvey(survey);
                                      setOpenMenuId(null);
                                    }}
                                    className="flex w-full items-center gap-2 px-3.5 py-2 text-xs font-medium text-pine-dark hover:bg-surface-page"
                                  >
                                    <Eye
                                      aria-hidden="true"
                                      className="h-3.5 w-3.5 text-teal-primary"
                                    />
                                    <span>Detail Kunjungan</span>
                                  </button>

                                  <Link
                                    href={`/villas/${survey.villa.slug}`}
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

      {/* Modal Detail Kunjungan Survey */}
      {detailSurvey && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="survey-detail-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-pine-dark/55 p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-border-soft bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3 border-b border-border-soft pb-3.5">
              <div>
                <p className="text-xs font-semibold text-teal-primary">
                  Detail Permintaan Survey
                </p>
                <h3
                  id="survey-detail-modal-title"
                  className="mt-0.5 text-base font-bold text-pine-dark"
                >
                  {detailSurvey.villa.name}
                </h3>
              </div>
              <span
                className={`inline-flex rounded-md border px-2.5 py-0.5 text-[11px] font-medium ${
                  SURVEY_STATUS_META[detailSurvey.status].badgeClass
                }`}
              >
                {SURVEY_STATUS_META[detailSurvey.status].label}
              </span>
            </div>

            <dl className="mt-4 space-y-2.5 text-xs">
              <div className="flex justify-between gap-2">
                <dt className="text-pine-muted">Calon Penyewa</dt>
                <dd className="font-semibold text-pine-dark">
                  {detailSurvey.customer.profile?.fullName ||
                    detailSurvey.customer.email}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-pine-muted">Email</dt>
                <dd className="text-pine-dark">{detailSurvey.customer.email}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-pine-muted">Nomor Telepon</dt>
                <dd className="text-pine-dark">
                  {detailSurvey.customer.profile?.phoneNumber || "-"}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-pine-muted">Jadwal Kunjungan</dt>
                <dd className="font-semibold text-pine-dark">
                  {formatSurveyDate(detailSurvey.surveyDate)} (
                  {detailSurvey.startTime} – {detailSurvey.endTime})
                </dd>
              </div>
              {detailSurvey.notes && (
                <div className="rounded-lg bg-surface-page p-3">
                  <dt className="font-semibold text-pine-dark">
                    Catatan Pemohon:
                  </dt>
                  <dd className="mt-1 text-pine-muted">{detailSurvey.notes}</dd>
                </div>
              )}
              {detailSurvey.rejectionReason && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 p-3">
                  <dt className="font-semibold text-rose-800">
                    Alasan Penolakan:
                  </dt>
                  <dd className="mt-1 text-rose-700">
                    {detailSurvey.rejectionReason}
                  </dd>
                </div>
              )}
            </dl>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDetailSurvey(null)}
                className="inline-flex h-9 items-center justify-center rounded-lg border border-border-soft bg-white px-4 text-xs font-semibold text-pine-dark hover:bg-surface-page"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Alasan Penolakan Survey */}
      {rejectingSurvey && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reject-survey-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-pine-dark/55 p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-border-soft bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <h3
                id="reject-survey-title"
                className="text-base font-bold text-pine-dark"
              >
                Tolak Jadwal Survey
              </h3>
              <button
                type="button"
                aria-label="Tutup modal penolakan"
                onClick={() => setRejectingSurvey(null)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-pine-muted hover:bg-surface-page"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmReject} className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="survey-rejection-reason"
                  className="mb-1.5 block text-xs font-semibold text-pine-dark"
                >
                  Alasan Penolakan (Wajib Diisi)
                </label>
                <textarea
                  id="survey-rejection-reason"
                  rows={3}
                  required
                  minLength={5}
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Contoh: Properti sedang dalam perawatan pada tanggal tersebut, silakan pilih tanggal lain."
                  className="w-full rounded-lg border border-border-soft bg-surface-page p-3 text-xs text-pine-dark focus:border-teal-primary focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRejectingSurvey(null)}
                  className="inline-flex h-9 items-center justify-center rounded-lg border border-border-soft bg-white px-4 text-xs font-semibold text-pine-dark hover:bg-surface-page"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={rejectMutation.isPending}
                  className="inline-flex h-9 items-center justify-center rounded-lg bg-rose-700 px-4 text-xs font-semibold text-white hover:bg-rose-800 disabled:opacity-50"
                >
                  {rejectMutation.isPending
                    ? "Memproses..."
                    : "Konfirmasi Penolakan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}