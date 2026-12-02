"use client";

import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  Clock,
  ExternalLink,
  FileText,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  XCircle,
} from "lucide-react";
import { useToast } from "@/presentation/components/toast-provider";
import { DashboardStatCard } from "@/presentation/modules/dashboard/components/dashboard-stat-card";
import {
  useOwnerApplication,
  useSubmitOwnerApplication,
} from "../hooks/use-owner-portal";

interface DocumentDraft {
  documentType: "KTP" | "NPWP" | "PROPERTY_DEED" | "OTHER";
  fileName: string;
  fileUrl: string;
}

const DOC_TYPE_LABELS: Record<DocumentDraft["documentType"], string> = {
  KTP: "Kartu Tanda Penduduk (KTP)",
  NPWP: "NPWP Pemilik",
  PROPERTY_DEED: "Akta / SHM Properti",
  OTHER: "Dokumen Pendukung Lainnya",
};

export function OwnerVerificationView() {
  const toast = useToast();
  const {
    data: application,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useOwnerApplication();
  const submitMutation = useSubmitOwnerApplication();

  const [fullName, setFullName] = useState("");
  const [identityNumber, setIdentityNumber] = useState("");
  const [documents, setDocuments] = useState<DocumentDraft[]>([
    { documentType: "KTP", fileName: "", fileUrl: "" },
  ]);

  function handleAddDoc() {
    setDocuments((prev) => [
      ...prev,
      { documentType: "PROPERTY_DEED", fileName: "", fileUrl: "" },
    ]);
  }

  function handleRemoveDoc(index: number) {
    setDocuments((prev) => prev.filter((_, idx) => idx !== index));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const validDocs = documents
      .map((d) => ({
        documentType: d.documentType,
        fileName: d.fileName.trim(),
        fileUrl: d.fileUrl.trim(),
      }))
      .filter((d) => d.fileName.length > 0 && d.fileUrl.length > 0);

    if (validDocs.length === 0) {
      toast.error(
        "Dokumen identitas wajib diisi",
        "Sertakan minimal satu dokumen KTP atau bukti kepemilikan properti."
      );
      return;
    }

    try {
      await submitMutation.mutateAsync({
        fullName: fullName.trim(),
        identityNumber: identityNumber.trim(),
        documents: validDocs,
      });
      toast.success(
        "Pengajuan verifikasi terkirim",
        "Tim Admin akan memeriksa dokumen identitas Anda."
      );
    } catch (err) {
      toast.error(
        "Gagal mengirim pengajuan",
        err instanceof Error ? err.message : "Periksa kembali isian Anda."
      );
    }
  }

  const canSubmitForm = !application || application.status === "REJECTED";

  const statusLabel = !application
    ? "Belum Diajukan"
    : application.status === "APPROVED"
      ? "Terverifikasi"
      : application.status === "PENDING"
        ? "Menunggu Konfirmasi"
        : "Ditolak";

  return (
    <main className="mx-auto max-w-[1360px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      {/* Breadcrumb & Judul Halaman */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs text-pine-muted"
          >
            <span>Portal Owner</span>
            <ChevronRight aria-hidden="true" className="h-3.5 w-3.5" />
            <span className="font-semibold text-pine-dark">
              Verifikasi Owner
            </span>
          </nav>
          <h1 className="mt-1 text-xl font-bold tracking-tight text-pine-dark sm:text-2xl">
            Verifikasi Identitas Pemilik Properti
          </h1>
          <p className="mt-1 text-xs text-pine-muted sm:text-sm">
            Lengkapi identitas diri dan dokumen kepemilikan agar properti villa
            Anda dapat ditayangkan kepada penyewa.
          </p>
        </div>

        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          title="Segarkan"
          aria-label="Segarkan status verifikasi"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-soft bg-white text-pine-dark transition-colors hover:bg-surface-page disabled:opacity-50"
        >
          <RefreshCw
            aria-hidden="true"
            className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
          />
        </button>
      </div>

      {/* Ringkasan Status Verifikasi Tanpa Pembungkus Luar */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <DashboardStatCard
          label="Status Akun Owner"
          value={statusLabel}
          helperText="Status kelayakan mengelola properti"
          Icon={
            application?.status === "APPROVED"
              ? CheckCircle2
              : application?.status === "REJECTED"
                ? XCircle
                : Clock
          }
          tone={
            application?.status === "APPROVED"
              ? "teal"
              : application?.status === "REJECTED"
                ? "terracotta"
                : "amber"
          }
        />
        <DashboardStatCard
          label="Dokumen Terlampir"
          value={application ? application.documents.length : 0}
          helperText="Berkas identitas & legalitas"
          Icon={FileText}
          tone="teal"
        />
        <DashboardStatCard
          label="Hak Akses Listing"
          value={application?.status === "APPROVED" ? "Aktif" : "Terbatas"}
          helperText={
            application?.status === "APPROVED"
              ? "Dapat menambah & mengelola villa"
              : "Terbuka setelah verifikasi disetujui"
          }
          Icon={ShieldCheck}
          tone={application?.status === "APPROVED" ? "teal" : "amber"}
        />
      </div>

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
            Gagal Memuat Status Verifikasi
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
          {/* Kartu Riwayat / Status Pengajuan Terakhir */}
          {application && (
            <section className="overflow-hidden rounded-xl border border-border-soft bg-white">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-soft px-4 py-4 sm:px-5">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-tint text-teal-primary">
                    {application.status === "APPROVED" ? (
                      <CheckCircle2 aria-hidden="true" className="h-5 w-5" />
                    ) : (
                      <Clock aria-hidden="true" className="h-5 w-5" />
                    )}
                  </span>
                  <div>
                    <h2 className="text-sm font-bold text-pine-dark">
                      Data Pengajuan Terakhir
                    </h2>
                    <p className="text-xs text-pine-muted">
                      {application.fullName} · NIK {application.identityNumber}
                    </p>
                  </div>
                </div>

                <span
                  className={`inline-flex rounded-md border px-2.5 py-0.5 text-xs font-medium ${application.status === "APPROVED"
                      ? "border-teal-primary/20 bg-teal-tint text-teal-primary"
                      : application.status === "PENDING"
                        ? "border-amber-200/80 bg-amber-50 text-amber-800"
                        : "border-rose-200/80 bg-rose-50 text-rose-700"
                    }`}
                >
                  {statusLabel}
                </span>
              </div>

              <div className="space-y-4 p-4 sm:p-5">
                {application.status === "REJECTED" &&
                  application.rejectionReason && (
                    <div className="rounded-lg border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800">
                      <strong>Catatan Penolakan Admin:</strong>{" "}
                      {application.rejectionReason}
                    </div>
                  )}

                <div className="overflow-x-auto rounded-lg border border-border-soft">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-border-soft bg-surface-page/70 font-medium text-pine-muted">
                        <th className="px-4 py-2.5">Jenis Dokumen</th>
                        <th className="px-4 py-2.5">Nama Berkas</th>
                        <th className="px-4 py-2.5 text-right">Tautan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-soft">
                      {application.documents.map((doc) => (
                        <tr
                          key={doc.id}
                          className="transition-colors hover:bg-surface-page/70"
                        >
                          <td className="px-4 py-2.5 font-semibold text-pine-dark">
                            {DOC_TYPE_LABELS[doc.documentType] ||
                              doc.documentType}
                          </td>
                          <td className="px-4 py-2.5 text-pine-muted">
                            {doc.fileName}
                          </td>
                          <td className="px-4 py-2.5 text-right">
                            <a
                              href={doc.fileUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-semibold text-teal-primary hover:underline"
                            >
                              <span>Buka Berkas</span>
                              <ExternalLink
                                aria-hidden="true"
                                className="h-3 w-3"
                              />
                            </a>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )}

          {/* Formulir Pengajuan Baru / Pengajuan Ulang */}
          {canSubmitForm && (
            <section className="overflow-hidden rounded-xl border border-border-soft bg-white">
              <div className="flex items-center gap-2.5 border-b border-border-soft px-4 py-4 sm:px-5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-tint text-teal-primary">
                  <ShieldCheck aria-hidden="true" className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-sm font-bold text-pine-dark">
                    {application?.status === "REJECTED"
                      ? "Ajukan Ulang Verifikasi Owner"
                      : "Formulir Pengajuan Verifikasi Owner"}
                  </h2>
                  <p className="text-xs text-pine-muted">
                    Pastikan NIK dan tautan dokumen dapat diakses oleh tim Admin
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5 p-4 sm:p-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="owner-full-name"
                      className="mb-1.5 block text-xs font-semibold text-pine-dark"
                    >
                      Nama Lengkap Sesuai KTP
                    </label>
                    <input
                      id="owner-full-name"
                      type="text"
                      required
                      minLength={3}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Masukkan nama lengkap"
                      className="h-9 w-full rounded-lg border border-border-soft bg-surface-page/80 px-3 text-[13px] text-pine-dark focus:border-teal-primary focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="owner-identity-number"
                      className="mb-1.5 block text-xs font-semibold text-pine-dark"
                    >
                      Nomor Induk Kependudukan (NIK 16 Digit)
                    </label>
                    <input
                      id="owner-identity-number"
                      type="text"
                      required
                      minLength={16}
                      maxLength={20}
                      value={identityNumber}
                      onChange={(e) => setIdentityNumber(e.target.value)}
                      placeholder="3201xxxxxxxxxxxx"
                      className="h-9 w-full rounded-lg border border-border-soft bg-surface-page/80 px-3 text-[13px] text-pine-dark focus:border-teal-primary focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-3 rounded-xl border border-border-soft bg-surface-page/60 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-bold text-pine-dark">
                      Dokumen Pendukung (KTP / NPWP / Bukti Kepemilikan)
                    </p>
                    <button
                      type="button"
                      onClick={handleAddDoc}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-teal-primary bg-white px-3 text-xs font-semibold text-teal-primary transition-colors hover:bg-teal-tint"
                    >
                      <Plus aria-hidden="true" className="h-3.5 w-3.5" />
                      <span>Tambah Dokumen</span>
                    </button>
                  </div>

                  {documents.map((doc, index) => (
                    <div
                      key={index}
                      className="grid grid-cols-1 gap-3 rounded-lg border border-border-soft bg-white p-3 sm:grid-cols-12 sm:items-end"
                    >
                      <div className="sm:col-span-3">
                        <label
                          htmlFor={`doc-type-${index}`}
                          className="mb-1 block text-xs font-medium text-pine-dark"
                        >
                          Jenis Dokumen
                        </label>
                        <select
                          id={`doc-type-${index}`}
                          value={doc.documentType}
                          onChange={(e) => {
                            const val = e.target
                              .value as DocumentDraft["documentType"];
                            setDocuments((prev) =>
                              prev.map((item, idx) =>
                                idx === index
                                  ? { ...item, documentType: val }
                                  : item
                              )
                            );
                          }}
                          className="h-9 w-full rounded-lg border border-border-soft bg-surface-page/80 px-2.5 text-xs text-pine-dark focus:border-teal-primary focus:bg-white focus:outline-none"
                        >
                          <option value="KTP">KTP</option>
                          <option value="NPWP">NPWP</option>
                          <option value="PROPERTY_DEED">
                            Akta / SHM Properti
                          </option>
                          <option value="OTHER">Dokumen Lainnya</option>
                        </select>
                      </div>

                      <div className="sm:col-span-4">
                        <label
                          htmlFor={`doc-name-${index}`}
                          className="mb-1 block text-xs font-medium text-pine-dark"
                        >
                          Nama Berkas
                        </label>
                        <input
                          id={`doc-name-${index}`}
                          type="text"
                          required
                          value={doc.fileName}
                          onChange={(e) => {
                            const val = e.target.value;
                            setDocuments((prev) =>
                              prev.map((item, idx) =>
                                idx === index ? { ...item, fileName: val } : item
                              )
                            );
                          }}
                          placeholder="ktp-pemilik.pdf"
                          className="h-9 w-full rounded-lg border border-border-soft bg-surface-page/80 px-3 text-xs text-pine-dark focus:border-teal-primary focus:bg-white focus:outline-none"
                        />
                      </div>

                      <div className="sm:col-span-4">
                        <label
                          htmlFor={`doc-url-${index}`}
                          className="mb-1 block text-xs font-medium text-pine-dark"
                        >
                          URL Berkas
                        </label>
                        <input
                          id={`doc-url-${index}`}
                          type="url"
                          required
                          value={doc.fileUrl}
                          onChange={(e) => {
                            const val = e.target.value;
                            setDocuments((prev) =>
                              prev.map((item, idx) =>
                                idx === index ? { ...item, fileUrl: val } : item
                              )
                            );
                          }}
                          placeholder="https://..."
                          className="h-9 w-full rounded-lg border border-border-soft bg-surface-page/80 px-3 text-xs text-pine-dark focus:border-teal-primary focus:bg-white focus:outline-none"
                        />
                      </div>

                      <div className="flex justify-end sm:col-span-1">
                        {documents.length > 1 && (
                          <button
                            type="button"
                            aria-label={`Hapus dokumen ke-${index + 1}`}
                            onClick={() => handleRemoveDoc(index)}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                          >
                            <Trash2 aria-hidden="true" className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={submitMutation.isPending}
                    className="inline-flex h-9 items-center justify-center rounded-lg bg-teal-primary px-5 text-xs font-semibold text-white transition-colors hover:bg-teal-hover disabled:opacity-50"
                  >
                    {submitMutation.isPending
                      ? "Mengirim Pengajuan..."
                      : "Kirim Pengajuan Verifikasi"}
                  </button>
                </div>
              </form>
            </section>
          )}
        </>
      )}
    </main>
  );
}