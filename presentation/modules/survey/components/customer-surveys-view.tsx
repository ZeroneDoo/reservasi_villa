"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  Clock,
  FileText,
  MapPin,
  Plus,
  RotateCcw,
  Search,
  XCircle,
} from "lucide-react";
import { SurveyStatus } from "@/data/models/survey.model";
import { GeometricCornerAccent } from "@/presentation/components/geometric-corner-accent";
import { useCancelSurvey, useSurveys } from "../hooks/use-surveys";

type SurveyFilter = "ALL" | SurveyStatus;

const FALLBACK_VILLA_IMAGE =
  "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80";

function formatDateWithDay(dateInput: string | Date) {
  return new Date(dateInput).toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

function formatDateBadge(dateInput: string | Date) {
  return new Date(dateInput).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function getSurveyStatusBadge(status: SurveyStatus) {
  switch (status) {
    case "APPROVED":
      return {
        label: "Jadwal Disetujui",
        className:
          "bg-teal-primary text-white border-teal-primary shadow-[0_1px_2px_rgba(19,42,46,0.08)]",
        Icon: CheckCircle2,
      };
    case "PENDING":
      return {
        label: "Menunggu Persetujuan",
        className:
          "bg-amber-100 text-amber-900 border-amber-300 shadow-[0_1px_2px_rgba(19,42,46,0.05)]",
        Icon: Clock,
      };
    case "COMPLETED":
      return {
        label: "Survey Selesai",
        className:
          "bg-white text-pine-dark border-pine-muted/35 shadow-[0_1px_2px_rgba(19,42,46,0.06)]",
        Icon: CheckCircle2,
      };
    case "REJECTED":
      return {
        label: "Ditolak Pemilik",
        className:
          "bg-red-100 text-red-800 border-red-300 shadow-[0_1px_2px_rgba(19,42,46,0.05)]",
        Icon: XCircle,
      };
    default:
      return {
        label: "Dibatalkan",
        className:
          "bg-red-100 text-red-800 border-red-300 shadow-[0_1px_2px_rgba(19,42,46,0.05)]",
        Icon: XCircle,
      };
  }
}

export function CustomerSurveysView() {
  const { data: surveys, isLoading, isError, error, refetch } = useSurveys();
  const cancelSurveyMutation = useCancelSurvey();

  const [activeFilter, setActiveFilter] = useState<SurveyFilter>("ALL");
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const statusCounts = useMemo(() => {
    const counts: Record<SurveyFilter, number> = {
      ALL: 0,
      PENDING: 0,
      APPROVED: 0,
      REJECTED: 0,
      COMPLETED: 0,
      CANCELLED: 0,
    };

    if (!surveys) return counts;

    counts.ALL = surveys.length;
    for (const item of surveys) {
      counts[item.status] += 1;
    }
    return counts;
  }, [surveys]);

  const filteredSurveys = useMemo(() => {
    if (!surveys) return [];
    if (activeFilter === "ALL") return surveys;
    return surveys.filter((item) => item.status === activeFilter);
  }, [surveys, activeFilter]);

  const filterPills: { key: SurveyFilter; label: string }[] = [
    { key: "ALL", label: "Semua" },
    { key: "PENDING", label: "Menunggu" },
    { key: "APPROVED", label: "Disetujui" },
    { key: "REJECTED", label: "Ditolak" },
    { key: "COMPLETED", label: "Selesai" },
    { key: "CANCELLED", label: "Dibatalkan" },
  ];

  async function handleCancelSurvey(surveyId: string, villaName: string) {
    setActionError(null);
    setActionSuccess(null);
    setCancellingId(surveyId);

    try {
      await cancelSurveyMutation.mutateAsync(surveyId);
      setActionSuccess(
        `Jadwal survey untuk ${villaName} berhasil dibatalkan.`
      );
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "Tidak dapat membatalkan jadwal survey saat ini."
      );
    } finally {
      setCancellingId(null);
    }
  }

  return (
    <div className="pb-12">
      {/* Hero Section dengan Motif Geometris Soft Teal */}
      <section className="relative overflow-hidden border-b border-border-soft bg-white py-8">
        <GeometricCornerAccent variant="hero" />

        <div className="app-container relative z-10">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-pine-dark sm:text-3xl">
                Jadwal Survey Lokasi
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm text-pine-muted">
                Pantau status persetujuan kunjungan langsung ke properti sebelum melakukan reservasi.
              </p>

              {!isLoading && !isError && surveys && surveys.length > 0 && (
                <p className="mt-2.5 text-xs font-medium text-pine-muted">
                  Total{" "}
                  <span className="font-bold text-pine-dark">
                    {statusCounts.ALL}
                  </span>{" "}
                  pengajuan &middot;{" "}
                  <span className="font-bold text-teal-primary">
                    {statusCounts.APPROVED}
                  </span>{" "}
                  disetujui &middot;{" "}
                  <span className="font-bold text-amber-800">
                    {statusCounts.PENDING}
                  </span>{" "}
                  menunggu konfirmasi pemilik
                </p>
              )}
            </div>

            <Link
              href="/villas"
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-lg bg-teal-primary px-4 text-sm font-semibold text-white shadow-[0_2px_6px_rgba(15,118,110,0.22)] transition-colors hover:bg-teal-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
            >
              <Plus aria-hidden="true" className="h-4 w-4" />
              <span>Ajukan Survey Baru</span>
            </Link>
          </div>

          {/* Filter Status Berbentuk Pill Ringkas */}
          <div
            role="group"
            aria-label="Filter status jadwal survey"
            className="mt-6 flex flex-wrap gap-2"
          >
            {filterPills.map((pill) => {
              const isActive = activeFilter === pill.key;
              const count = statusCounts[pill.key];

              return (
                <button
                  key={pill.key}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActiveFilter(pill.key)}
                  className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary ${
                    isActive
                      ? "bg-teal-primary text-white shadow-[0_1px_2px_rgba(15,118,110,0.2)]"
                      : "border border-border-soft bg-white/95 text-pine-dark hover:border-teal-primary/40 hover:bg-teal-mist"
                  }`}
                >
                  <span>{pill.label}</span>
                  {!isLoading && !isError && surveys && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-teal-mist text-pine-muted"
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Konten Daftar Survey */}
      <div className="app-container mt-7 space-y-4">
        {actionSuccess && (
          <div
            role="status"
            className="flex items-center justify-between gap-3 rounded-xl border border-teal-primary/30 bg-teal-tint px-4 py-3 text-sm font-medium text-teal-hover"
          >
            <span className="flex items-center gap-2">
              <CheckCircle2 aria-hidden="true" className="h-4 w-4 shrink-0" />
              <span>{actionSuccess}</span>
            </span>
            <button
              type="button"
              onClick={() => setActionSuccess(null)}
              aria-label="Tutup pemberitahuan"
              className="min-h-[44px] px-2 text-xs font-semibold underline hover:text-pine-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
            >
              Tutup
            </button>
          </div>
        )}

        {actionError && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
          >
            {actionError}
          </div>
        )}

        {isLoading && (
          <div
            className="space-y-4"
            aria-busy="true"
            aria-label="Memuat daftar jadwal survey"
          >
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-44 animate-pulse rounded-xl border border-border-soft bg-white"
              />
            ))}
          </div>
        )}

        {isError && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-white p-8 text-center"
          >
            <AlertCircle
              aria-hidden="true"
              className="mx-auto h-9 w-9 text-red-700"
            />
            <h2 className="mt-3 text-lg font-bold text-pine-dark">
              Gagal Memuat Jadwal Survey
            </h2>
            <p className="mt-1 text-sm text-pine-muted">
              {error instanceof Error
                ? error.message
                : "Terjadi kesalahan saat mengambil data jadwal survey."}
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-teal-primary px-5 text-sm font-semibold text-white hover:bg-teal-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
            >
              Coba Lagi
            </button>
          </div>
        )}

        {/* Empty State: Belum Ada Pengajuan Sama Sekali */}
        {!isLoading && !isError && surveys && surveys.length === 0 && (
          <div className="rounded-xl border border-border-soft bg-white p-10 text-center">
            <CalendarCheck
              aria-hidden="true"
              className="mx-auto h-10 w-10 text-terracotta-accent"
            />
            <h2 className="mt-3 text-lg font-bold text-pine-dark">
              Belum Ada Pengajuan Survey
            </h2>
            <p className="mx-auto mt-1 max-w-md text-sm text-pine-muted">
              Pilih villa yang Anda minati di katalog dan ajukan jadwal survey langsung dengan pemilik properti.
            </p>
            <Link
              href="/villas"
              className="mt-6 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-teal-primary px-5 text-sm font-semibold text-white hover:bg-teal-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
            >
              <Search aria-hidden="true" className="h-4 w-4" />
              <span>Jelajahi Katalog Villa</span>
            </Link>
          </div>
        )}

        {/* Empty State: Kategori Filter Kosong */}
        {!isLoading &&
          !isError &&
          surveys &&
          surveys.length > 0 &&
          filteredSurveys.length === 0 && (
            <div className="rounded-xl border border-border-soft bg-white p-10 text-center">
              <CalendarCheck
                aria-hidden="true"
                className="mx-auto h-10 w-10 text-teal-primary"
              />
              <h2 className="mt-3 text-lg font-bold text-pine-dark">
                Tidak Ada Jadwal pada Status Ini
              </h2>
              <p className="mx-auto mt-1 max-w-md text-sm text-pine-muted">
                Belum ada pengajuan survey yang sesuai dengan filter status yang sedang dipilih.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setActiveFilter("ALL")}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-border-soft bg-white px-5 text-sm font-semibold text-pine-dark hover:border-teal-primary hover:bg-teal-tint hover:text-teal-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
                >
                  <RotateCcw aria-hidden="true" className="h-4 w-4" />
                  <span>Tampilkan Semua Jadwal</span>
                </button>
                <Link
                  href="/villas"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-teal-primary px-5 text-sm font-semibold text-white hover:bg-teal-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
                >
                  <Search aria-hidden="true" className="h-4 w-4" />
                  <span>Jelajahi Katalog Villa</span>
                </Link>
              </div>
            </div>
          )}

        {/* Daftar Kartu Survey */}
        {!isLoading && !isError && filteredSurveys.length > 0 && (
          <div className="space-y-4">
            {filteredSurveys.map((survey) => {
              const badge = getSurveyStatusBadge(survey.status);
              const StatusIcon = badge.Icon;
              const canCancel =
                survey.status === "PENDING" || survey.status === "APPROVED";
              const villaName =
                survey.villa?.name || "Villa Terverifikasi VillaStay";
              const villaAddress =
                survey.villa?.address || "Lokasi terverifikasi oleh admin";
              const villaSlug = survey.villa?.slug;
              const villaImage =
                survey.villa?.imageUrl || FALLBACK_VILLA_IMAGE;

              return (
                <article
                  key={survey.id}
                  className="group relative overflow-hidden rounded-xl border border-border-soft bg-white shadow-[0_1px_3px_rgba(19,42,46,0.05)] transition-colors hover:border-teal-primary/40"
                >
                  {/* Motif sudut lengkung dan bidang diagonal di kanan kartu */}
                  <GeometricCornerAccent variant="card" />

                  <div className="relative z-10 flex flex-col lg:flex-row">
                    {/* Kolom Kiri: Thumbnail Villa & Tag Tanggal */}
                    <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-teal-mist sm:aspect-[16/8] lg:aspect-auto lg:w-64">
                      <img
                        src={villaImage}
                        alt={villaName}
                        width={480}
                        height={320}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                      <span className="absolute left-3 top-3 rounded-md bg-pine-dark/90 px-2.5 py-1 text-xs font-bold tracking-wide text-white">
                        {formatDateBadge(survey.surveyDate)}
                      </span>
                    </div>

                    {/* Kolom Tengah & Kanan: Informasi Villa, Jadwal Kunjungan, Status, & Aksi */}
                    <div className="flex flex-1 flex-col justify-between gap-4 p-4 sm:p-5 lg:flex-row lg:items-stretch">
                      <div className="flex flex-col justify-between space-y-4">
                        <div className="space-y-1.5">
                          <h2 className="text-base font-bold text-pine-dark sm:text-lg">
                            {villaSlug ? (
                              <Link
                                href={`/villas/${villaSlug}`}
                                className="transition-colors hover:text-teal-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
                              >
                                {villaName}
                              </Link>
                            ) : (
                              villaName
                            )}
                          </h2>

                          <p className="flex items-start gap-1.5 text-xs text-pine-muted">
                            <MapPin
                              aria-hidden="true"
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-primary"
                            />
                            <span>{villaAddress}</span>
                          </p>
                        </div>

                        {/* Rincian Tanggal & Jam Operasional Kunjungan */}
                        <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5">
                          <div>
                            <p className="text-[11px] font-semibold tracking-wider text-pine-muted uppercase">
                              Tanggal Survey
                            </p>
                            <p className="mt-0.5 inline-flex items-center gap-1.5 text-sm font-semibold text-pine-dark">
                              <Calendar
                                aria-hidden="true"
                                className="h-3.5 w-3.5 text-teal-primary"
                              />
                              <span>{formatDateWithDay(survey.surveyDate)}</span>
                            </p>
                          </div>

                          <span
                            aria-hidden="true"
                            className="hidden h-7 w-px bg-border-soft sm:inline-block"
                          />

                          <div>
                            <p className="text-[11px] font-semibold tracking-wider text-pine-muted uppercase">
                              Jam Operasional Villa
                            </p>
                            <p className="mt-0.5 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-hover">
                              <Clock
                                aria-hidden="true"
                                className="h-3.5 w-3.5 text-teal-primary"
                              />
                              <span>
                                Check-in {survey.startTime} WIB &bull; Check-out{" "}
                                {survey.endTime} WIB
                              </span>
                            </p>
                          </div>
                        </div>

                        {survey.notes && (
                          <p className="flex items-start gap-1.5 text-xs text-pine-muted">
                            <FileText
                              aria-hidden="true"
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-pine-muted"
                            />
                            <span>Catatan: {survey.notes}</span>
                          </p>
                        )}

                        {survey.status === "REJECTED" && survey.rejectionReason && (
                          <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
                            <span className="font-semibold">
                              Alasan penolakan:
                            </span>{" "}
                            {survey.rejectionReason}
                          </div>
                        )}
                      </div>

                      {/* Kolom Kanan: Lencana Status Kontras Tinggi & Baris Aksi */}
                      <div className="flex flex-col items-start justify-between gap-3 border-t border-border-soft pt-3.5 sm:flex-row sm:items-center lg:flex-col lg:items-end lg:justify-between lg:border-t-0 lg:pt-0">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${badge.className}`}
                        >
                          <StatusIcon
                            aria-hidden="true"
                            className="h-3.5 w-3.5"
                          />
                          <span>{badge.label}</span>
                        </span>

                        <div className="flex flex-wrap items-center gap-2.5">
                          {villaSlug && (
                            <Link
                              href={`/villas/${villaSlug}`}
                              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-border-soft bg-white/95 px-4 text-sm font-semibold text-pine-dark transition-colors hover:border-teal-primary hover:bg-teal-tint hover:text-teal-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
                            >
                              <span>Lihat Detail Villa</span>
                              <ArrowUpRight
                                aria-hidden="true"
                                className="h-4 w-4 text-teal-primary"
                              />
                            </Link>
                          )}

                          {canCancel && (
                            <button
                              type="button"
                              disabled={cancellingId === survey.id}
                              onClick={() =>
                                handleCancelSurvey(survey.id, villaName)
                              }
                              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-white px-4 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 disabled:opacity-60"
                            >
                              <XCircle
                                aria-hidden="true"
                                className="h-4 w-4"
                              />
                              <span>
                                {cancellingId === survey.id
                                  ? "Membatalkan..."
                                  : "Batalkan Survey"}
                              </span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}