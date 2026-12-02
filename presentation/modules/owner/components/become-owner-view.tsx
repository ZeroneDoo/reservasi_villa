"use client";

import { useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileCheck2,
  FileText,
  Info,
  Loader2,
  ShieldCheck,
  Upload,
  XCircle,
} from "lucide-react";
import { useToast } from "@/presentation/components/toast-provider";
import {
  useOwnerApplication,
  useSubmitOwnerApplication,
} from "../hooks/use-owner-portal";

type RequiredKycDocType = "KTP" | "NPWP";

interface RequiredDocumentSlot {
  documentType: RequiredKycDocType;
  title: string;
  description: string;
  placeholder: string;
  fileName: string;
  fileUrl: string;
  isUploading: boolean;
}

const DOC_TYPE_LABELS: Record<string, string> = {
  KTP: "Kartu Tanda Penduduk (KTP)",
  NPWP: "Nomor Pokok Wajib Pajak (NPWP)",
  PROPERTY_DEED: "Akta / SHM Properti",
};

function isPdfDocument(urlOrName: string): boolean {
  return urlOrName.trim().toLowerCase().endsWith(".pdf");
}

export function BecomeOwnerView() {
  const { data: session, status: authStatus, update: updateSession } = useSession();
  const toast = useToast();
  const isCustomer =
    authStatus === "authenticated" && session?.user?.role === "CUSTOMER";

  const {
    data: application,
    isLoading,
    isError,
    refetch,
  } = useOwnerApplication();
  const submitMutation = useSubmitOwnerApplication();

  const [fullName, setFullName] = useState(session?.user?.name || "");
  const [identityNumber, setIdentityNumber] = useState("");
  const [documents, setDocuments] = useState<RequiredDocumentSlot[]>([
    {
      documentType: "KTP",
      title: "1. Kartu Tanda Penduduk (KTP)",
      description: "Unggah foto atau scan PDF KTP pemilik yang masih berlaku dan terbaca jelas.",
      placeholder: "ktp-pemilik.jpg / ktp-pemilik.pdf",
      fileName: "",
      fileUrl: "",
      isUploading: false,
    },
    {
      documentType: "NPWP",
      title: "2. Nomor Pokok Wajib Pajak (NPWP)",
      description: "Unggah foto kartu NPWP atau dokumen PDF bukti terdaftar NPWP pemilik.",
      placeholder: "npwp-pemilik.jpg / npwp-pemilik.pdf",
      fileName: "",
      fileUrl: "",
      isUploading: false,
    },
  ]);

  async function handleUploadDocument(docType: RequiredKycDocType, file: File) {
    setDocuments((prev) =>
      prev.map((item) =>
        item.documentType === docType ? { ...item, isUploading: true } : item
      )
    );

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/owner-applications/upload", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();

      if (!res.ok) {
        throw new Error(
          json?.error?.message || json?.message || "Gagal mengunggah berkas dokumen."
        );
      }

      const uploadedUrl = json.data.fileUrl as string;
      const uploadedName = json.data.fileName as string;

      setDocuments((prev) =>
        prev.map((item) =>
          item.documentType === docType
            ? {
                ...item,
                fileUrl: uploadedUrl,
                fileName: uploadedName,
                isUploading: false,
              }
            : item
        )
      );

      toast.success(
        `Berkas ${docType} terunggah`,
        `${uploadedName} berhasil dilampirkan.`
      );
    } catch (err) {
      setDocuments((prev) =>
        prev.map((item) =>
          item.documentType === docType ? { ...item, isUploading: false } : item
        )
      );
      toast.error(
        `Gagal mengunggah ${docType}`,
        err instanceof Error ? err.message : "Periksa format dan ukuran berkas."
      );
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (documents.some((d) => d.isUploading)) {
      toast.info(
        "Unggahan masih berlangsung",
        "Tunggu hingga seluruh berkas selesai diunggah."
      );
      return;
    }

    const missingDocs = documents.filter((d) => !d.fileUrl.trim());
    if (missingDocs.length > 0) {
      toast.error(
        "Dokumen wajib belum lengkap",
        `Harap unggah berkas ${missingDocs.map((d) => d.documentType).join(" dan ")} terlebih dahulu.`
      );
      return;
    }

    try {
      await submitMutation.mutateAsync({
        fullName: fullName.trim(),
        identityNumber: identityNumber.trim(),
        documents: documents.map((d) => ({
          documentType: d.documentType,
          fileName: d.fileName.trim() || `${d.documentType.toLowerCase()}-berkas`,
          fileUrl: d.fileUrl.trim(),
        })),
      });
      toast.success(
        "Pengajuan verifikasi terkirim",
        "Tim Admin akan meninjau dokumen KTP dan NPWP Anda."
      );
    } catch (err) {
      toast.error(
        "Gagal mengirim pengajuan",
        err instanceof Error ? err.message : "Periksa kembali isian formulir Anda."
      );
    }
  }

  if (authStatus === "loading") {
    return (
      <div className="app-container py-10" aria-busy="true">
        <div className="mx-auto h-72 max-w-3xl animate-pulse rounded-2xl border border-border-soft bg-white" />
      </div>
    );
  }

  if (authStatus !== "authenticated") {
    return (
      <div className="app-container py-12">
        <div className="mx-auto max-w-xl rounded-2xl border border-border-soft bg-white p-8 text-center">
          <Building2 aria-hidden="true" className="mx-auto h-10 w-10 text-teal-primary" />
          <h1 className="mt-3 text-xl font-bold text-pine-dark">
            Daftarkan Properti Villa Anda
          </h1>
          <p className="mt-2 text-sm text-pine-muted">
            Masuk dengan akun Customer terlebih dahulu untuk mengajukan verifikasi identitas sebagai Pemilik Villa.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/login?callbackUrl=%2Fbecome-owner"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-teal-primary px-5 text-sm font-semibold text-white hover:bg-teal-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
            >
              Masuk untuk Melanjutkan
            </Link>
            <Link
              href="/register"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-border-soft bg-white px-5 text-sm font-semibold text-pine-dark hover:bg-teal-mist focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
            >
              Buat Akun Baru
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (session?.user?.role === "OWNER") {
    return (
      <div className="app-container py-12">
        <div className="mx-auto max-w-xl rounded-2xl border border-border-soft bg-white p-8 text-center">
          <CheckCircle2 aria-hidden="true" className="mx-auto h-10 w-10 text-teal-primary" />
          <h1 className="mt-3 text-xl font-bold text-pine-dark">
            Akun Anda Sudah Terdaftar sebagai Pemilik Villa
          </h1>
          <p className="mt-2 text-sm text-pine-muted">
            Anda sudah dapat menambahkan properti villa beserta dokumen Akta/SHM masing-masing melalui Portal Owner.
          </p>
          <Link
            href="/owner"
            className="mt-6 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-teal-primary px-5 text-sm font-semibold text-white hover:bg-teal-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
          >
            <span>Buka Portal Owner</span>
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  const canSubmitForm = isCustomer && (!application || application.status === "REJECTED");

  return (
    <div className="pb-12">
      <div
        className="border-b border-border-soft py-8"
        style={{
          backgroundImage:
            "radial-gradient(circle at 12% 20%, rgba(15, 118, 110, 0.12), transparent 42%), radial-gradient(circle at 88% 15%, rgba(184, 74, 39, 0.08), transparent 38%)",
        }}
      >
        <div className="app-container max-w-3xl">
          <h1 className="text-2xl font-bold text-pine-dark sm:text-3xl">
            Daftar Sebagai Pemilik Villa
          </h1>
          <p className="mt-1.5 text-sm text-pine-muted">
            Lengkapi verifikasi identitas KTP dan NPWP untuk mengaktifkan akun Pemilik Villa di VillaStay.
          </p>
        </div>
      </div>

      <div className="app-container mt-8 max-w-3xl space-y-6">
        {isLoading ? (
          <div
            aria-busy="true"
            className="h-64 animate-pulse rounded-2xl border border-border-soft bg-white"
          />
        ) : isError ? (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-white p-6 text-center"
          >
            <AlertCircle aria-hidden="true" className="mx-auto h-8 w-8 text-red-700" />
            <p className="mt-2 text-sm font-bold text-pine-dark">
              Gagal Memuat Status Pengajuan
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-teal-primary px-5 text-sm font-semibold text-white hover:bg-teal-hover"
            >
              Muat Ulang
            </button>
          </div>
        ) : (
          <>
            {application && (
              <section className="rounded-2xl border border-border-soft bg-white p-6 shadow-[0_1px_3px_rgba(19,42,46,0.06)]">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-soft pb-4">
                  <div className="flex items-center gap-3">
                    {application.status === "APPROVED" ? (
                      <CheckCircle2 aria-hidden="true" className="h-6 w-6 text-teal-primary" />
                    ) : application.status === "REJECTED" ? (
                      <XCircle aria-hidden="true" className="h-6 w-6 text-red-700" />
                    ) : (
                      <Clock aria-hidden="true" className="h-6 w-6 text-amber-700" />
                    )}
                    <div>
                      <h2 className="text-base font-bold text-pine-dark">
                        Status Pengajuan Terakhir
                      </h2>
                      <p className="text-xs text-pine-muted">
                        {application.fullName} (NIK {application.identityNumber})
                      </p>
                    </div>
                  </div>

                  <span
                    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                      application.status === "APPROVED"
                        ? "bg-teal-tint text-teal-hover"
                        : application.status === "REJECTED"
                        ? "bg-red-50 text-red-700"
                        : "bg-amber-50 text-amber-800"
                    }`}
                  >
                    {application.status === "APPROVED"
                      ? "Disetujui"
                      : application.status === "REJECTED"
                      ? "Ditolak"
                      : "Menunggu Verifikasi Admin"}
                  </span>
                </div>

                {application.status === "APPROVED" && (
                  <div className="mt-4 rounded-xl border border-teal-primary/30 bg-teal-tint p-4 text-sm text-pine-dark">
                    <p className="font-semibold">
                      Pengajuan Anda telah disetujui Admin.
                    </p>
                    <p className="mt-1 text-xs text-pine-muted">
                      Perbarui sesi akun Anda untuk membuka Portal Owner dan mulai mendaftarkan villa beserta Akta/SHM properti.
                    </p>
                    <button
                      type="button"
                      onClick={async () => {
                        await updateSession();
                        window.location.href = "/owner";
                      }}
                      className="mt-3 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-teal-primary px-4 text-xs font-semibold text-white hover:bg-teal-hover"
                    >
                      <span>Aktifkan &amp; Masuk ke Portal Owner</span>
                      <ArrowRight aria-hidden="true" className="h-4 w-4" />
                    </button>
                  </div>
                )}

                {application.status === "REJECTED" && application.rejectionReason && (
                  <div
                    role="alert"
                    className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-800"
                  >
                    <strong>Alasan Penolakan:</strong> {application.rejectionReason}
                  </div>
                )}

                <ul className="mt-4 divide-y divide-border-soft rounded-xl border border-border-soft">
                  {application.documents.map((doc) => {
                    const isPdf = isPdfDocument(doc.fileUrl);

                    return (
                      <li
                        key={doc.id}
                        className="flex items-center justify-between gap-3 px-4 py-3 text-xs"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          {isPdf ? (
                            <div className="flex h-10 w-14 shrink-0 items-center justify-center rounded-md border border-border-soft bg-teal-tint text-teal-primary">
                              <FileText aria-hidden="true" className="h-5 w-5" />
                            </div>
                          ) : (
                            <img
                              src={doc.fileUrl}
                              alt={doc.fileName}
                              width={56}
                              height={40}
                              className="h-10 w-14 shrink-0 rounded-md border border-border-soft object-cover"
                            />
                          )}
                          <div className="min-w-0">
                            <p className="font-semibold text-pine-dark">
                              {DOC_TYPE_LABELS[doc.documentType] || doc.documentType}
                            </p>
                            <p className="truncate text-pine-muted">{doc.fileName}</p>
                          </div>
                        </div>
                        <a
                          href={doc.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex shrink-0 items-center gap-1 font-semibold text-teal-hover hover:underline"
                        >
                          <span>{isPdf ? "Buka PDF" : "Lihat Foto"}</span>
                          <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}

            {canSubmitForm && (
              <section className="rounded-2xl border border-border-soft bg-white p-6 shadow-[0_1px_3px_rgba(19,42,46,0.06)]">
                <div className="flex items-center gap-2.5 border-b border-border-soft pb-4">
                  <ShieldCheck aria-hidden="true" className="h-5 w-5 text-teal-primary" />
                  <div>
                    <h2 className="text-base font-bold text-pine-dark">
                      {application?.status === "REJECTED"
                        ? "Ajukan Ulang Verifikasi Pemilik Villa"
                        : "Formulir Verifikasi Identitas Pemilik Villa"}
                    </h2>
                    <p className="text-xs text-pine-muted">
                      Isi data sesuai KTP dan unggah 2 dokumen wajib (KTP dan NPWP).
                    </p>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="mt-5 space-y-5">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="become-owner-fullname"
                        className="block text-xs font-semibold text-pine-dark"
                      >
                        Nama Lengkap Sesuai KTP
                      </label>
                      <input
                        id="become-owner-fullname"
                        type="text"
                        required
                        minLength={3}
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Masukkan nama lengkap"
                        className="mt-1.5 min-h-[44px] w-full rounded-lg border border-border-soft bg-white px-3.5 text-sm text-pine-dark focus:border-teal-primary focus:ring-2 focus:ring-teal-primary focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="become-owner-nik"
                        className="block text-xs font-semibold text-pine-dark"
                      >
                        Nomor Induk Kependudukan (NIK 16 Digit)
                      </label>
                      <input
                        id="become-owner-nik"
                        type="text"
                        inputMode="numeric"
                        pattern="\d{16}"
                        required
                        minLength={16}
                        maxLength={16}
                        value={identityNumber}
                        onChange={(e) =>
                          setIdentityNumber(e.target.value.replace(/\D/g, ""))
                        }
                        placeholder="3201xxxxxxxxxxxx"
                        className="mt-1.5 min-h-[44px] w-full rounded-lg border border-border-soft bg-white px-3.5 text-sm text-pine-dark focus:border-teal-primary focus:ring-2 focus:ring-teal-primary focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-4 rounded-xl border border-border-soft bg-teal-mist/45 p-4">
                    <div>
                      <p className="text-xs font-bold text-pine-dark">
                        Dokumen Identitas Wajib (2 Berkas: KTP &amp; NPWP)
                      </p>
                      <p className="mt-0.5 text-[11px] text-pine-muted">
                        Mendukung format foto (JPG, PNG, WEBP, AVIF) maupun dokumen PDF (maksimal 10 MB per berkas).
                      </p>
                    </div>

                    {documents.map((doc) => {
                      const isPdf = isPdfDocument(doc.fileUrl || doc.fileName);

                      return (
                        <div
                          key={doc.documentType}
                          className="rounded-xl border border-border-soft bg-white p-4"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <div className="flex items-center gap-2">
                                <h3 className="text-xs font-bold text-pine-dark">
                                  {doc.title}
                                </h3>
                                <span className="rounded-full bg-teal-tint px-2 py-0.5 text-[10px] font-semibold text-teal-hover">
                                  Wajib
                                </span>
                              </div>
                              <p className="mt-0.5 text-xs text-pine-muted">
                                {doc.description}
                              </p>
                            </div>
                          </div>

                          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-dashed border-border-soft bg-surface-page p-3">
                            {doc.fileUrl ? (
                              <div className="flex min-w-0 items-center gap-3">
                                {isPdf ? (
                                  <div className="flex h-13 w-18 shrink-0 flex-col items-center justify-center rounded-md border border-border-soft bg-teal-tint text-teal-primary">
                                    <FileText aria-hidden="true" className="h-5 w-5" />
                                    <span className="mt-0.5 text-[10px] font-bold">
                                      PDF
                                    </span>
                                  </div>
                                ) : (
                                  <img
                                    src={doc.fileUrl}
                                    alt={`Pratinjau ${doc.documentType}`}
                                    width={72}
                                    height={52}
                                    className="h-13 w-18 shrink-0 rounded-md border border-border-soft object-cover"
                                  />
                                )}

                                <div className="min-w-0">
                                  <p className="flex items-center gap-1.5 text-xs font-semibold text-teal-primary">
                                    <FileCheck2
                                      aria-hidden="true"
                                      className="h-3.5 w-3.5 shrink-0"
                                    />
                                    <span className="truncate">{doc.fileName}</span>
                                  </p>
                                  <a
                                    href={doc.fileUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-medium text-pine-muted hover:text-teal-hover hover:underline"
                                  >
                                    <span>Pratinjau berkas</span>
                                    <ExternalLink
                                      aria-hidden="true"
                                      className="h-3 w-3"
                                    />
                                  </a>
                                </div>
                              </div>
                            ) : (
                              <p className="text-xs text-pine-muted">
                                Belum ada berkas ({doc.placeholder}).
                              </p>
                            )}

                            <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg border border-teal-primary bg-white px-3.5 text-xs font-semibold text-teal-hover transition-colors hover:bg-teal-tint">
                              {doc.isUploading ? (
                                <>
                                  <Loader2
                                    aria-hidden="true"
                                    className="h-4 w-4 animate-spin"
                                  />
                                  <span>Mengunggah...</span>
                                </>
                              ) : (
                                <>
                                  <Upload aria-hidden="true" className="h-4 w-4" />
                                  <span>
                                    {doc.fileUrl
                                      ? "Ganti Berkas"
                                      : "Unggah Foto / PDF"}
                                  </span>
                                </>
                              )}
                              <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp,image/avif,application/pdf"
                                disabled={doc.isUploading}
                                className="sr-only"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    void handleUploadDocument(
                                      doc.documentType,
                                      file
                                    );
                                    e.target.value = "";
                                  }
                                }}
                              />
                            </label>
                          </div>
                        </div>
                      );
                    })}

                    <div className="flex items-start gap-2.5 rounded-lg border border-border-soft bg-white p-3 text-xs text-pine-muted">
                      <Info
                        aria-hidden="true"
                        className="mt-0.5 h-4 w-4 shrink-0 text-teal-primary"
                      />
                      <p>
                        Dokumen kepemilikan atau hak kelola properti (<strong>Akta / SHM</strong>) tidak perlu diunggah di tahap ini, melainkan diunggah pada masing-masing unit saat Anda membuat listing villa di Portal Owner.
                      </p>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={
                        submitMutation.isPending ||
                        documents.some((d) => d.isUploading)
                      }
                      className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-teal-primary px-6 text-sm font-semibold text-white transition-colors hover:bg-teal-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary disabled:opacity-60"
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
      </div>
    </div>
  );
}