"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Banknote,
  Bath,
  BedDouble,
  Building2,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileCheck2,
  FileText,
  ImagePlus,
  Loader2,
  MapPin,
  MapPinned,
  Plus,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  Type,
  Upload,
  UploadCloud,
  Users,
  X,
} from "lucide-react";
import {
  buildGoogleMapsUrlFromCoordinates,
  extractCoordinatesFromGoogleMapsInput,
  isShortGoogleMapsUrl,
  ParsedMapCoordinates,
} from "@/lib/utils/google-maps";
import { useToast } from "@/presentation/components/toast-provider";
import {
  OwnerVillaItem,
  useCreateOwnerVilla,
  useMasterFacilities,
  useUpdateOwnerVilla,
  VillaDocumentType,
} from "../hooks/use-owner-portal";

interface PhotoDraft {
  id: string;
  photoUrl: string;
  caption: string;
  isThumbnail: boolean;
}

interface DocumentDraft {
  id: string;
  documentType: VillaDocumentType;
  documentNumber: string;
  fileUrl: string;
  fileName: string;
}

interface OwnerVillaFormModalProps {
  isOpen: boolean;
  editingVilla: OwnerVillaItem | null;
  onClose: () => void;
}

const DOCUMENT_TYPE_OPTIONS: { value: VillaDocumentType; label: string }[] = [
  { value: "AKTA_JUAL_BELI", label: "Akta Jual Beli (AJB)" },
  { value: "SHM", label: "Sertifikat Hak Milik (SHM)" },
  { value: "IMB_PBG", label: "IMB / Persetujuan Bangunan Gedung (PBG)" },
  { value: "SURAT_KUASA", label: "Surat Kuasa Pengelolaan Properti" },
  { value: "OTHER", label: "Dokumen Legalitas Lainnya" },
];

function createDraftId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function createEmptyDocumentDraft(): DocumentDraft {
  return {
    id: createDraftId(),
    documentType: "AKTA_JUAL_BELI",
    documentNumber: "",
    fileUrl: "",
    fileName: "",
  };
}

export function OwnerVillaFormModal({
  isOpen,
  editingVilla,
  onClose,
}: OwnerVillaFormModalProps) {
  const toast = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { data: facilities = [] } = useMasterFacilities();
  const createMutation = useCreateOwnerVilla();
  const updateMutation = useUpdateOwnerVilla();

  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [description, setDescription] = useState("");
  const [pricePerNight, setPricePerNight] = useState("1500000");
  const [guestCapacity, setGuestCapacity] = useState("4");
  const [bedroomCount, setBedroomCount] = useState("2");
  const [bathroomCount, setBathroomCount] = useState("2");
  const [checkInTime, setCheckInTime] = useState("14:00");
  const [checkOutTime, setCheckOutTime] = useState("12:00");
  const [cancellationDeadlineDays, setCancellationDeadlineDays] = useState("3");

  const [googleMapsUrl, setGoogleMapsUrl] = useState("");
  const [resolvedCoords, setResolvedCoords] =
    useState<ParsedMapCoordinates | null>(null);
  const [isParsingMapUrl, setIsParsingMapUrl] = useState(false);
  const [mapParseError, setMapParseError] = useState<string | null>(null);

  const [selectedFacilityIds, setSelectedFacilityIds] = useState<string[]>([]);
  const [photos, setPhotos] = useState<PhotoDraft[]>([]);
  const [isUploadingPhotos, setIsUploadingPhotos] = useState(false);
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  const [documents, setDocuments] = useState<DocumentDraft[]>([
    createEmptyDocumentDraft(),
  ]);
  const [uploadingDocId, setUploadingDocId] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    if (editingVilla) {
      setName(editingVilla.name);
      setAddress(editingVilla.address);
      setDescription(editingVilla.description);
      setPricePerNight(String(editingVilla.pricePerNight));
      setGuestCapacity(String(editingVilla.guestCapacity));
      setBedroomCount(String(editingVilla.bedroomCount));
      setBathroomCount(String(editingVilla.bathroomCount));
      setCheckInTime(editingVilla.checkInTime || "14:00");
      setCheckOutTime(editingVilla.checkOutTime || "12:00");
      setCancellationDeadlineDays(
        String(editingVilla.cancellationDeadlineDays ?? 3)
      );

      if (
        editingVilla.latitude !== null &&
        editingVilla.longitude !== null &&
        !Number.isNaN(Number(editingVilla.latitude)) &&
        !Number.isNaN(Number(editingVilla.longitude))
      ) {
        const lat = Number(editingVilla.latitude);
        const lng = Number(editingVilla.longitude);
        setResolvedCoords({ latitude: lat, longitude: lng });
        setGoogleMapsUrl(buildGoogleMapsUrlFromCoordinates(lat, lng));
      } else {
        setResolvedCoords(null);
        setGoogleMapsUrl("");
      }
      setMapParseError(null);

      setSelectedFacilityIds(
        editingVilla.facilities.map((f) => f.facilityId)
      );
      setPhotos(
        editingVilla.photos.map((p) => ({
          id: p.id || createDraftId(),
          photoUrl: p.photoUrl,
          caption: p.caption ?? "",
          isThumbnail: p.isThumbnail,
        }))
      );
      setDocuments(
        editingVilla.documents && editingVilla.documents.length > 0
          ? editingVilla.documents.map((d) => ({
              id: d.id || createDraftId(),
              documentType: d.documentType,
              documentNumber: d.documentNumber ?? "",
              fileUrl: d.fileUrl,
              fileName: d.fileName,
            }))
          : [createEmptyDocumentDraft()]
      );
    } else {
      setName("");
      setAddress("");
      setDescription("");
      setPricePerNight("1500000");
      setGuestCapacity("4");
      setBedroomCount("2");
      setBathroomCount("2");
      setCheckInTime("14:00");
      setCheckOutTime("12:00");
      setCancellationDeadlineDays("3");
      setGoogleMapsUrl("");
      setResolvedCoords(null);
      setMapParseError(null);
      setSelectedFacilityIds([]);
      setPhotos([]);
      setDocuments([createEmptyDocumentDraft()]);
    }
  }, [isOpen, editingVilla]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  async function processGoogleMapsUrl(
    rawValue: string
  ): Promise<ParsedMapCoordinates | null> {
    const trimmed = rawValue.trim();
    setMapParseError(null);

    if (!trimmed) {
      setResolvedCoords(null);
      return null;
    }

    const direct = extractCoordinatesFromGoogleMapsInput(trimmed);
    if (direct) {
      setResolvedCoords(direct);
      return direct;
    }

    if (isShortGoogleMapsUrl(trimmed)) {
      setIsParsingMapUrl(true);
      try {
        const res = await fetch("/api/owner/villas/parse-maps-url", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: trimmed }),
        });
        const json = await res.json();

        if (!res.ok) {
          setResolvedCoords(null);
          setMapParseError(
            json?.error?.message ||
              json?.message ||
              "Tautan Google Maps tidak dapat dibaca."
          );
          return null;
        }

        const coords: ParsedMapCoordinates = {
          latitude: Number(json.data.latitude),
          longitude: Number(json.data.longitude),
        };
        setResolvedCoords(coords);
        return coords;
      } catch {
        setResolvedCoords(null);
        setMapParseError("Gagal memproses tautan Google Maps. Coba lagi.");
        return null;
      } finally {
        setIsParsingMapUrl(false);
      }
    }

    setResolvedCoords(null);
    setMapParseError(
      "Format tautan belum memuat titik koordinat. Salin link lokasi dari Google Maps (Bagikan → Salin link)."
    );
    return null;
  }

  function handleMapsUrlChange(nextValue: string) {
    setGoogleMapsUrl(nextValue);
    setMapParseError(null);

    const trimmed = nextValue.trim();
    if (!trimmed) {
      setResolvedCoords(null);
      return;
    }

    const direct = extractCoordinatesFromGoogleMapsInput(trimmed);
    if (direct) {
      setResolvedCoords(direct);
    } else if (isShortGoogleMapsUrl(trimmed)) {
      void processGoogleMapsUrl(trimmed);
    } else {
      setResolvedCoords(null);
    }
  }

  function handleClearMapsUrl() {
    setGoogleMapsUrl("");
    setResolvedCoords(null);
    setMapParseError(null);
  }

  function toggleFacility(facilityId: string) {
    setSelectedFacilityIds((prev) =>
      prev.includes(facilityId)
        ? prev.filter((id) => id !== facilityId)
        : [...prev, facilityId]
    );
  }

  async function handleUploadFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;

    const files = Array.from(fileList);
    setIsUploadingPhotos(true);

    try {
      const uploadedItems: PhotoDraft[] = [];

      for (const file of files) {
        const formData = new FormData();
        formData.append("file", file);

        const res = await fetch("/api/owner/villas/upload", {
          method: "POST",
          body: formData,
        });
        const json = await res.json();

        if (!res.ok) {
          throw new Error(
            json?.error?.message ||
              json?.message ||
              `Gagal mengunggah ${file.name}`
          );
        }

        const rawBaseName = file.name.replace(/\.[^/.]+$/, "");
        uploadedItems.push({
          id: createDraftId(),
          photoUrl: json.data.photoUrl,
          caption: rawBaseName.replace(/[-_]+/g, " "),
          isThumbnail: false,
        });
      }

      setPhotos((prev) => {
        const combined = [...prev, ...uploadedItems];
        const hasCover = combined.some((item) => item.isThumbnail);
        if (!hasCover && combined.length > 0) {
          combined[0] = { ...combined[0], isThumbnail: true };
        }
        return combined;
      });

      toast.success(
        `${uploadedItems.length} foto berhasil diunggah`,
        "Pilih satu foto sebagai sampul utama katalog."
      );
    } catch (err) {
      toast.error(
        "Gagal mengunggah foto",
        err instanceof Error ? err.message : "Terjadi kesalahan unggahan."
      );
    } finally {
      setIsUploadingPhotos(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  function handleSetCoverPhoto(targetId: string) {
    setPhotos((prev) =>
      prev.map((item) => ({
        ...item,
        isThumbnail: item.id === targetId,
      }))
    );
  }

  function handleUpdateCaption(targetId: string, caption: string) {
    setPhotos((prev) =>
      prev.map((item) =>
        item.id === targetId ? { ...item, caption } : item
      )
    );
  }

  function handleRemovePhoto(targetId: string) {
    setPhotos((prev) => {
      const remaining = prev.filter((item) => item.id !== targetId);
      if (
        remaining.length > 0 &&
        !remaining.some((item) => item.isThumbnail)
      ) {
        remaining[0] = { ...remaining[0], isThumbnail: true };
      }
      return remaining;
    });
  }

  async function handleDocumentFileUpload(docId: string, file: File | null) {
    if (!file) return;

    setUploadingDocId(docId);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/villas/documents/upload", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();

      if (!res.ok) {
        throw new Error(
          json?.error?.message ||
            json?.message ||
            "Gagal mengunggah berkas akta properti."
        );
      }

      setDocuments((prev) =>
        prev.map((doc) =>
          doc.id === docId
            ? {
                ...doc,
                fileUrl: json.data.fileUrl,
                fileName: json.data.fileName,
              }
            : doc
        )
      );

      toast.success(
        "Dokumen akta terunggah",
        `${file.name} siap dilampirkan pada properti ini.`
      );
    } catch (err) {
      toast.error(
        "Gagal mengunggah dokumen",
        err instanceof Error ? err.message : "Terjadi kesalahan unggahan."
      );
    } finally {
      setUploadingDocId(null);
    }
  }

  function handleAddDocumentRow() {
    setDocuments((prev) => [
      ...prev,
      {
        id: createDraftId(),
        documentType: "SHM",
        documentNumber: "",
        fileUrl: "",
        fileName: "",
      },
    ]);
  }

  function handleRemoveDocumentRow(docId: string) {
    setDocuments((prev) => prev.filter((item) => item.id !== docId));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (photos.length === 0) {
      toast.error(
        "Foto properti belum diunggah",
        "Unggah minimal satu foto villa sebelum menyimpan."
      );
      return;
    }

    const validDocuments = documents
      .filter((d) => d.fileUrl.trim().length > 0)
      .map((d) => ({
        documentType: d.documentType,
        documentNumber: d.documentNumber.trim() || undefined,
        fileUrl: d.fileUrl.trim(),
        fileName: d.fileName.trim() || "dokumen-akta-villa",
      }));

    if (validDocuments.length === 0) {
      toast.error(
        "Dokumen akta properti wajib diunggah",
        "Unggah minimal satu berkas Akta Jual Beli, SHM, IMB/PBG, atau Surat Kuasa."
      );
      return;
    }

    let finalCoords = resolvedCoords;
    if (googleMapsUrl.trim() && !finalCoords) {
      finalCoords = await processGoogleMapsUrl(googleMapsUrl);
      if (!finalCoords) {
        toast.error(
          "Tautan Google Maps belum valid",
          "Perbaiki tautan lokasi atau kosongkan kolom jika belum tersedia."
        );
        return;
      }
    }

    const payload = {
      name: name.trim(),
      address: address.trim(),
      description: description.trim(),
      pricePerNight: Number(pricePerNight),
      guestCapacity: Number(guestCapacity),
      bedroomCount: Number(bedroomCount),
      bathroomCount: Number(bathroomCount),
      checkInTime,
      checkOutTime,
      cancellationDeadlineDays: Number(cancellationDeadlineDays),
      ...(finalCoords
        ? {
            latitude: finalCoords.latitude,
            longitude: finalCoords.longitude,
          }
        : {}),
      photos: photos.map((p, idx) => ({
        photoUrl: p.photoUrl,
        caption: p.caption.trim() || undefined,
        isThumbnail: p.isThumbnail,
        sortOrder: idx,
      })),
      documents: validDocuments,
      facilities: selectedFacilityIds.map((facilityId) => ({
        facilityId,
      })),
    };

    try {
      if (editingVilla) {
        await updateMutation.mutateAsync({
          villaId: editingVilla.id,
          payload,
        });
        toast.success(
          "Perubahan villa disimpan",
          editingVilla.verificationStatus === "REJECTED"
            ? "Revisi properti & akta telah dikirim ulang ke Admin untuk ditinjau."
            : "Informasi properti, foto, dan dokumen akta terbaru telah diperbarui."
        );
      } else {
        await createMutation.mutateAsync(payload);
        toast.success(
          "Villa berhasil didaftarkan",
          "Properti & dokumen akta Anda masuk antrean moderasi Admin sebelum tayang."
        );
      }
      onClose();
    } catch (err) {
      toast.error(
        editingVilla ? "Gagal memperbarui villa" : "Gagal mendaftarkan villa",
        err instanceof Error ? err.message : "Periksa kembali isian formulir."
      );
    }
  }

  const previewEmbedUrl = resolvedCoords
    ? `https://maps.google.com/maps?q=${resolvedCoords.latitude},${resolvedCoords.longitude}&t=&z=15&ie=UTF8&iwloc=&output=embed`
    : null;

  const previewDirectUrl = resolvedCoords
    ? buildGoogleMapsUrlFromCoordinates(
        resolvedCoords.latitude,
        resolvedCoords.longitude
      )
    : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="villa-form-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-pine-dark/50 p-3 backdrop-blur-[2px] sm:p-5"
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 -z-10"
      />

      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-border-soft bg-white shadow-[0_20px_50px_rgba(19,42,46,0.22)]">
        {/* FIXED HEADER */}
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-border-soft bg-white px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-teal-primary/20 bg-teal-tint text-teal-primary">
              <Building2
                aria-hidden="true"
                strokeWidth={1.85}
                className="h-5 w-5"
              />
            </span>
            <div>
              <h2
                id="villa-form-modal-title"
                className="text-base font-bold text-pine-dark sm:text-lg"
              >
                {editingVilla ? "Edit Detail Villa" : "Daftarkan Villa Baru"}
              </h2>
              <p className="mt-0.5 text-xs text-pine-muted">
                Lengkapi foto sampul, rincian properti, jadwal operasional, dan
                akta kepemilikan untuk katalog VillaStay.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup formulir villa"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-pine-muted transition-colors hover:bg-surface-page hover:text-pine-dark focus-visible:outline-2 focus-visible:outline-teal-primary"
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>

        {/* BODY SCROLLABLE TANPA SCROLLBAR */}
        <form
          id="owner-villa-form"
          onSubmit={handleSubmit}
          className="flex-1 space-y-5 overflow-y-auto px-5 py-5 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden sm:px-6"
        >
          {/* SECTION 1: FOTO VILLA & SAMPUL UTAMA */}
          <section className="rounded-xl border border-border-soft bg-surface-page/55 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-teal-primary text-xs font-bold text-white tabular-nums">
                  1
                </span>
                <div>
                  <h3 className="text-sm font-bold text-pine-dark">
                    Foto Villa &amp; Sampul Utama
                  </h3>
                  <p className="text-xs text-pine-muted">
                    Unggah foto langsung dari perangkat dan pilih satu foto
                    sebagai sampul katalog.
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={isUploadingPhotos}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-teal-primary/30 bg-white px-3.5 text-xs font-semibold text-teal-primary transition-colors hover:bg-teal-tint/70 disabled:opacity-60"
              >
                {isUploadingPhotos ? (
                  <>
                    <Loader2
                      aria-hidden="true"
                      className="h-3.5 w-3.5 animate-spin"
                    />
                    <span>Mengunggah...</span>
                  </>
                ) : (
                  <>
                    <ImagePlus
                      aria-hidden="true"
                      strokeWidth={1.85}
                      className="h-3.5 w-3.5"
                    />
                    <span>Pilih Foto</span>
                  </>
                )}
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              multiple
              onChange={(e) => handleUploadFiles(e.target.files)}
              className="hidden"
            />

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDraggingOver(true);
              }}
              onDragLeave={() => setIsDraggingOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDraggingOver(false);
                void handleUploadFiles(e.dataTransfer.files);
              }}
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              className={`mt-3.5 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-5 text-center transition-colors ${
                isDraggingOver
                  ? "border-teal-primary bg-teal-tint/60"
                  : "border-border-soft bg-white hover:border-teal-primary/50 hover:bg-teal-mist/30"
              }`}
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-tint text-teal-primary">
                <UploadCloud
                  aria-hidden="true"
                  strokeWidth={1.75}
                  className="h-5 w-5"
                />
              </span>
              <p className="mt-2 text-xs font-semibold text-pine-dark">
                Klik untuk memilih gambar atau seret file foto ke area ini
              </p>
              <p className="mt-0.5 text-[11px] text-pine-muted">
                Mendukung JPG, PNG, WEBP, AVIF · Maksimal 5 MB per foto
              </p>
            </div>

            {photos.length > 0 && (
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {photos.map((photo, idx) => (
                  <div
                    key={photo.id}
                    className={`rounded-xl border bg-white p-3 transition-colors ${
                      photo.isThumbnail
                        ? "border-teal-primary ring-1 ring-teal-primary/30"
                        : "border-border-soft"
                    }`}
                  >
                    <div className="relative aspect-[16/9] w-full overflow-hidden rounded-lg bg-surface-page">
                      <img
                        src={photo.photoUrl}
                        alt={photo.caption || `Foto villa ${idx + 1}`}
                        width={480}
                        height={270}
                        className="h-full w-full object-cover"
                      />

                      {photo.isThumbnail && (
                        <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-md bg-teal-primary px-2 py-0.5 text-[11px] font-semibold text-white shadow-xs">
                          <Star
                            aria-hidden="true"
                            className="h-3 w-3 fill-current"
                          />
                          <span>Sampul Utama</span>
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => handleRemovePhoto(photo.id)}
                        title="Hapus foto"
                        aria-label={`Hapus foto ${idx + 1}`}
                        className="absolute top-2 right-2 inline-flex h-7 w-7 items-center justify-center rounded-lg bg-pine-dark/75 text-white transition-colors hover:bg-rose-600"
                      >
                        <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="mt-2.5 flex items-center gap-2">
                      <div className="relative flex-1">
                        <Type
                          aria-hidden="true"
                          className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-pine-muted"
                        />
                        <input
                          type="text"
                          value={photo.caption}
                          onChange={(e) =>
                            handleUpdateCaption(photo.id, e.target.value)
                          }
                          placeholder="Keterangan foto (misal: Kolam renang)"
                          aria-label={`Keterangan foto ${idx + 1}`}
                          className="h-8 w-full rounded-lg border border-border-soft bg-surface-page/70 pr-2.5 pl-8 text-xs text-pine-dark placeholder:text-pine-muted/70 focus:border-teal-primary focus:bg-white focus:outline-none"
                        />
                      </div>

                      {!photo.isThumbnail && (
                        <button
                          type="button"
                          onClick={() => handleSetCoverPhoto(photo.id)}
                          className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-border-soft bg-white px-2.5 text-[11px] font-semibold text-pine-dark transition-colors hover:border-teal-primary hover:text-teal-primary"
                        >
                          <Star aria-hidden="true" className="h-3 w-3" />
                          <span>Jadikan Sampul</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* SECTION 2: IDENTITAS & DESKRIPSI PROPERTI */}
          <section className="rounded-xl border border-border-soft bg-white p-4 sm:p-5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-teal-primary text-xs font-bold text-white tabular-nums">
                2
              </span>
              <div>
                <h3 className="text-sm font-bold text-pine-dark">
                  Identitas &amp; Deskripsi Properti
                </h3>
                <p className="text-xs text-pine-muted">
                  Informasi nama villa, alamat lokasi, dan gambaran fasilitas
                  utama.
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-3.5">
              <div>
                <label
                  htmlFor="villa-name"
                  className="mb-1.5 block text-xs font-semibold text-pine-dark"
                >
                  Nama Villa
                </label>
                <div className="relative">
                  <Building2
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-pine-muted"
                  />
                  <input
                    id="villa-name"
                    type="text"
                    required
                    minLength={3}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Contoh: Villa Tirta Ubud Private Pool"
                    className="h-10 w-full rounded-lg border border-border-soft bg-surface-page/70 pr-3.5 pl-9.5 text-sm text-pine-dark placeholder:text-pine-muted/70 focus:border-teal-primary focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="villa-address"
                  className="mb-1.5 block text-xs font-semibold text-pine-dark"
                >
                  Alamat Lengkap Properti
                </label>
                <div className="relative">
                  <MapPin
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-pine-muted"
                  />
                  <input
                    id="villa-address"
                    type="text"
                    required
                    minLength={10}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Jalan, kecamatan, kabupaten/kota, provinsi"
                    className="h-10 w-full rounded-lg border border-border-soft bg-surface-page/70 pr-3.5 pl-9.5 text-sm text-pine-dark placeholder:text-pine-muted/70 focus:border-teal-primary focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="villa-description"
                  className="mb-1.5 block text-xs font-semibold text-pine-dark"
                >
                  Deskripsi &amp; Keunggulan Villa
                </label>
                <div className="relative">
                  <FileText
                    aria-hidden="true"
                    className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-pine-muted"
                  />
                  <textarea
                    id="villa-description"
                    rows={3}
                    required
                    minLength={20}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Jelaskan suasana lingkungan, akses lokasi, serta keunggulan bagi tamu..."
                    className="w-full rounded-lg border border-border-soft bg-surface-page/70 py-2.5 pr-3.5 pl-9.5 text-sm text-pine-dark placeholder:text-pine-muted/70 focus:border-teal-primary focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 3: TARIF, KAPASITAS & JADWAL MENGINAP */}
          <section className="rounded-xl border border-border-soft bg-white p-4 sm:p-5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-teal-primary text-xs font-bold text-white tabular-nums">
                3
              </span>
              <div>
                <h3 className="text-sm font-bold text-pine-dark">
                  Tarif, Kapasitas &amp; Jadwal Menginap
                </h3>
                <p className="text-xs text-pine-muted">
                  Tentukan harga sewa per malam, daya tampung tamu, serta
                  ketentuan waktu menginap.
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-3.5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                <div className="sm:col-span-5">
                  <label
                    htmlFor="villa-price"
                    className="mb-1.5 block text-xs font-semibold text-pine-dark"
                  >
                    Tarif Reguler per Malam (Rp)
                  </label>
                  <div className="relative">
                    <Banknote
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-pine-muted"
                    />
                    <input
                      id="villa-price"
                      type="number"
                      min={10000}
                      required
                      value={pricePerNight}
                      onChange={(e) => setPricePerNight(e.target.value)}
                      className="h-10 w-full rounded-lg border border-border-soft bg-surface-page/70 pr-3 pl-9.5 text-sm text-pine-dark tabular-nums focus:border-teal-primary focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="sm:col-span-3">
                  <label
                    htmlFor="villa-guests"
                    className="mb-1.5 block text-xs font-semibold text-pine-dark"
                  >
                    Kapasitas Tamu
                  </label>
                  <div className="relative">
                    <Users
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-pine-muted"
                    />
                    <input
                      id="villa-guests"
                      type="number"
                      min={1}
                      required
                      value={guestCapacity}
                      onChange={(e) => setGuestCapacity(e.target.value)}
                      className="h-10 w-full rounded-lg border border-border-soft bg-surface-page/70 pr-2.5 pl-9.5 text-sm text-pine-dark tabular-nums focus:border-teal-primary focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="villa-bedrooms"
                    className="mb-1.5 block text-xs font-semibold text-pine-dark"
                  >
                    Kamar
                  </label>
                  <div className="relative">
                    <BedDouble
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-pine-muted"
                    />
                    <input
                      id="villa-bedrooms"
                      type="number"
                      min={1}
                      required
                      value={bedroomCount}
                      onChange={(e) => setBedroomCount(e.target.value)}
                      className="h-10 w-full rounded-lg border border-border-soft bg-surface-page/70 pr-2 pl-8.5 text-sm text-pine-dark tabular-nums focus:border-teal-primary focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="villa-bathrooms"
                    className="mb-1.5 block text-xs font-semibold text-pine-dark"
                  >
                    K. Mandi
                  </label>
                  <div className="relative">
                    <Bath
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-pine-muted"
                    />
                    <input
                      id="villa-bathrooms"
                      type="number"
                      min={1}
                      required
                      value={bathroomCount}
                      onChange={(e) => setBathroomCount(e.target.value)}
                      className="h-10 w-full rounded-lg border border-border-soft bg-surface-page/70 pr-2 pl-8.5 text-sm text-pine-dark tabular-nums focus:border-teal-primary focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="villa-checkin"
                    className="mb-1.5 block text-xs font-semibold text-pine-dark"
                  >
                    Jam Check-in (WIB)
                  </label>
                  <div className="relative">
                    <Clock
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-pine-muted"
                    />
                    <input
                      id="villa-checkin"
                      type="time"
                      required
                      value={checkInTime}
                      onChange={(e) => setCheckInTime(e.target.value)}
                      className="h-10 w-full rounded-lg border border-border-soft bg-surface-page/70 pr-3 pl-9.5 text-sm text-pine-dark focus:border-teal-primary focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="villa-checkout"
                    className="mb-1.5 block text-xs font-semibold text-pine-dark"
                  >
                    Jam Check-out (WIB)
                  </label>
                  <div className="relative">
                    <Clock
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-pine-muted"
                    />
                    <input
                      id="villa-checkout"
                      type="time"
                      required
                      value={checkOutTime}
                      onChange={(e) => setCheckOutTime(e.target.value)}
                      className="h-10 w-full rounded-lg border border-border-soft bg-surface-page/70 pr-3 pl-9.5 text-sm text-pine-dark focus:border-teal-primary focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="villa-cancellation"
                    className="mb-1.5 block text-xs font-semibold text-pine-dark"
                  >
                    Batas Pembatalan Gratis (Hari)
                  </label>
                  <div className="relative">
                    <ShieldCheck
                      aria-hidden="true"
                      className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-pine-muted"
                    />
                    <input
                      id="villa-cancellation"
                      type="number"
                      min={0}
                      required
                      value={cancellationDeadlineDays}
                      onChange={(e) =>
                        setCancellationDeadlineDays(e.target.value)
                      }
                      className="h-10 w-full rounded-lg border border-border-soft bg-surface-page/70 pr-3 pl-9.5 text-sm text-pine-dark tabular-nums focus:border-teal-primary focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 4: LOKASI GOOGLE MAPS & FASILITAS TERSEDIA */}
          <section className="rounded-xl border border-border-soft bg-white p-4 sm:p-5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-teal-primary text-xs font-bold text-white tabular-nums">
                4
              </span>
              <div>
                <h3 className="text-sm font-bold text-pine-dark">
                  Lokasi Google Maps &amp; Fasilitas Tersedia
                </h3>
                <p className="text-xs text-pine-muted">
                  Tempel tautan lokasi dari Google Maps agar pin peta dan rute
                  navigasi penyewa akurat.
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="villa-google-maps-url"
                  className="mb-1.5 block text-xs font-semibold text-pine-dark"
                >
                  Tautan Lokasi Google Maps (Opsional)
                </label>
                <div className="relative">
                  <MapPinned
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-pine-muted"
                  />
                  <input
                    id="villa-google-maps-url"
                    type="text"
                    value={googleMapsUrl}
                    onChange={(e) => handleMapsUrlChange(e.target.value)}
                    onBlur={(e) => {
                      if (e.target.value.trim() && !resolvedCoords) {
                        void processGoogleMapsUrl(e.target.value);
                      }
                    }}
                    placeholder="Tempel link Google Maps (contoh: https://maps.app.goo.gl/... atau https://www.google.com/maps/...)"
                    className="h-10 w-full rounded-lg border border-border-soft bg-surface-page/70 pr-9 pl-9.5 text-sm text-pine-dark placeholder:text-pine-muted/70 focus:border-teal-primary focus:bg-white focus:outline-none"
                  />
                  {isParsingMapUrl ? (
                    <Loader2
                      aria-hidden="true"
                      className="absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 animate-spin text-teal-primary"
                    />
                  ) : (
                    googleMapsUrl && (
                      <button
                        type="button"
                        onClick={handleClearMapsUrl}
                        title="Hapus tautan lokasi"
                        aria-label="Hapus tautan lokasi Google Maps"
                        className="absolute top-1/2 right-2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-pine-muted transition-colors hover:bg-surface-page hover:text-pine-dark"
                      >
                        <X aria-hidden="true" className="h-3.5 w-3.5" />
                      </button>
                    )
                  )}
                </div>

                <p className="mt-1.5 text-[11px] text-pine-muted">
                  Cara menyalin: buka titik lokasi villa di Google Maps, pilih{" "}
                  <strong className="font-semibold text-pine-dark">
                    Bagikan (Share)
                  </strong>
                  , lalu klik{" "}
                  <strong className="font-semibold text-pine-dark">
                    Salin link
                  </strong>
                  .
                </p>

                {mapParseError && (
                  <div
                    role="alert"
                    className="mt-2.5 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50/80 px-3 py-2 text-xs text-rose-800"
                  >
                    <AlertCircle
                      aria-hidden="true"
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-700"
                    />
                    <span>{mapParseError}</span>
                  </div>
                )}

                {resolvedCoords && previewEmbedUrl && previewDirectUrl && (
                  <div className="mt-3 overflow-hidden rounded-xl border border-teal-primary/25 bg-teal-mist/35">
                    <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
                      <div className="flex items-center gap-1.5 text-xs font-medium text-teal-hover">
                        <CheckCircle2
                          aria-hidden="true"
                          className="h-3.5 w-3.5 shrink-0 text-teal-primary"
                        />
                        <span>
                          Titik lokasi terdeteksi:{" "}
                          <span className="font-semibold tabular-nums">
                            {resolvedCoords.latitude.toFixed(6)},{" "}
                            {resolvedCoords.longitude.toFixed(6)}
                          </span>
                        </span>
                      </div>

                      <a
                        href={previewDirectUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-primary hover:text-teal-hover"
                      >
                        <span>Uji di Google Maps</span>
                        <ExternalLink
                          aria-hidden="true"
                          className="h-3 w-3"
                        />
                      </a>
                    </div>

                    <iframe
                      title="Pratinjau titik lokasi villa di Google Maps"
                      src={previewEmbedUrl}
                      width={640}
                      height={150}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      className="h-[150px] w-full border-t border-border-soft"
                    />
                  </div>
                )}
              </div>

              <div>
                <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-pine-dark">
                  <Sparkles
                    aria-hidden="true"
                    className="h-3.5 w-3.5 text-teal-primary"
                  />
                  <span>Fasilitas Tersedia</span>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {facilities.map((facility) => {
                    const checked = selectedFacilityIds.includes(facility.id);
                    return (
                      <label
                        key={facility.id}
                        className={`flex min-h-[40px] cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                          checked
                            ? "border-teal-primary bg-teal-tint/60 text-teal-primary"
                            : "border-border-soft bg-surface-page/40 text-pine-dark hover:bg-surface-page"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleFacility(facility.id)}
                          className="h-4 w-4 rounded border-border-soft accent-teal-primary"
                        />
                        <span className="truncate">{facility.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 5: DOKUMEN LEGALITAS & AKTA PROPERTI (WAJIB) */}
          <section className="rounded-xl border border-teal-primary/25 bg-teal-mist/35 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-teal-primary text-xs font-bold text-white tabular-nums">
                  5
                </span>
                <div>
                  <h3 className="flex items-center gap-1.5 text-sm font-bold text-pine-dark">
                    <FileCheck2
                      aria-hidden="true"
                      className="h-4 w-4 text-teal-primary"
                    />
                    <span>Dokumen Legalitas &amp; Akta Properti (Wajib)</span>
                  </h3>
                  <p className="text-xs text-pine-muted">
                    Unggah pindaian Akta Jual Beli (AJB), SHM, IMB/PBG, atau
                    Surat Kuasa Pengelolaan untuk unit villa ini (JPG, PNG,
                    WEBP, AVIF, atau PDF maks. 8 MB).
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleAddDocumentRow}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-teal-primary/35 bg-white px-3 text-xs font-semibold text-teal-primary transition-colors hover:bg-teal-tint/70"
              >
                <Plus aria-hidden="true" className="h-3.5 w-3.5" />
                <span>Tambah Dokumen</span>
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {documents.map((doc, idx) => {
                const isPdf = doc.fileUrl.toLowerCase().endsWith(".pdf");
                const isUploading = uploadingDocId === doc.id;

                return (
                  <div
                    key={doc.id}
                    className="space-y-3 rounded-xl border border-border-soft bg-white p-3.5"
                  >
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor={`villa-doc-type-${doc.id}`}
                          className="mb-1 block text-xs font-semibold text-pine-dark"
                        >
                          Jenis Dokumen Legalitas
                        </label>
                        <select
                          id={`villa-doc-type-${doc.id}`}
                          value={doc.documentType}
                          onChange={(e) =>
                            setDocuments((prev) =>
                              prev.map((item) =>
                                item.id === doc.id
                                  ? {
                                      ...item,
                                      documentType: e.target
                                        .value as VillaDocumentType,
                                    }
                                  : item
                              )
                            )
                          }
                          className="h-10 w-full rounded-lg border border-border-soft bg-surface-page/70 px-3 text-xs font-medium text-pine-dark focus:border-teal-primary focus:bg-white focus:outline-none"
                        >
                          {DOCUMENT_TYPE_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor={`villa-doc-number-${doc.id}`}
                          className="mb-1 block text-xs font-semibold text-pine-dark"
                        >
                          Nomor Akta / Sertifikat (Opsional)
                        </label>
                        <input
                          id={`villa-doc-number-${doc.id}`}
                          type="text"
                          value={doc.documentNumber}
                          onChange={(e) =>
                            setDocuments((prev) =>
                              prev.map((item) =>
                                item.id === doc.id
                                  ? { ...item, documentNumber: e.target.value }
                                  : item
                              )
                            )
                          }
                          placeholder="Contoh: SHM No. 01428 / Ubud"
                          className="h-10 w-full rounded-lg border border-border-soft bg-surface-page/70 px-3 text-xs text-pine-dark placeholder:text-pine-muted/70 focus:border-teal-primary focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2.5">
                      <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-dashed border-teal-primary bg-teal-mist/50 px-3.5 text-xs font-semibold text-teal-primary transition-colors hover:bg-teal-tint">
                        {isUploading ? (
                          <>
                            <Loader2
                              aria-hidden="true"
                              className="h-3.5 w-3.5 animate-spin"
                            />
                            <span>Mengunggah berkas...</span>
                          </>
                        ) : (
                          <>
                            <Upload aria-hidden="true" className="h-3.5 w-3.5" />
                            <span>
                              {doc.fileUrl
                                ? "Ganti Berkas Akta"
                                : "Unggah Berkas Gambar / PDF"}
                            </span>
                          </>
                        )}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/avif,application/pdf"
                          disabled={isUploading}
                          onChange={(e) => {
                            void handleDocumentFileUpload(
                              doc.id,
                              e.target.files?.[0] ?? null
                            );
                            e.target.value = "";
                          }}
                          className="sr-only"
                        />
                      </label>

                      {documents.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveDocumentRow(doc.id)}
                          aria-label={`Hapus dokumen legalitas ${idx + 1}`}
                          className="inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-50"
                        >
                          <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                          <span>Hapus</span>
                        </button>
                      )}
                    </div>

                    {doc.fileUrl && (
                      <div className="flex items-center justify-between gap-3 rounded-lg border border-border-soft bg-surface-page/70 p-2.5">
                        <div className="flex min-w-0 items-center gap-2.5">
                          {isPdf ? (
                            <FileText
                              aria-hidden="true"
                              className="h-7 w-7 shrink-0 text-rose-700"
                            />
                          ) : (
                            <img
                              src={doc.fileUrl}
                              alt={doc.fileName}
                              className="h-11 w-14 shrink-0 rounded border border-border-soft bg-white object-cover"
                            />
                          )}
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-pine-dark">
                              {doc.fileName}
                            </p>
                            <p className="text-[11px] text-teal-primary">
                              Berkas siap diverifikasi Admin
                            </p>
                          </div>
                        </div>

                        <a
                          href={doc.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Pratinjau dokumen ${doc.fileName} di tab baru`}
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border-soft bg-white text-pine-dark transition-colors hover:bg-teal-mist"
                        >
                          <ExternalLink
                            aria-hidden="true"
                            className="h-3.5 w-3.5"
                          />
                        </a>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </form>

        {/* FIXED FOOTER TOMBOL AKSI */}
        <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-border-soft bg-surface-page/75 px-5 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="inline-flex h-10 items-center justify-center rounded-lg border border-border-soft bg-white px-4 text-xs font-semibold text-pine-dark transition-colors hover:bg-surface-page disabled:opacity-60"
          >
            Batal
          </button>

          <button
            type="submit"
            form="owner-villa-form"
            disabled={
              isSubmitting ||
              isUploadingPhotos ||
              isParsingMapUrl ||
              uploadingDocId !== null
            }
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-teal-primary px-5 text-xs font-semibold text-white transition-colors hover:bg-teal-hover disabled:opacity-60"
          >
            {isSubmitting && (
              <Loader2 aria-hidden="true" className="h-3.5 w-3.5 animate-spin" />
            )}
            <span>
              {editingVilla ? "Simpan Perubahan" : "Daftarkan Villa"}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}