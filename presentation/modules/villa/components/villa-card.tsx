"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  MapPin,
  MessageCircleMore,
  ShieldCheck,
  Star,
} from "lucide-react";
import { VillaEntity } from "@/data/models/villa.model";
import { formatRupiah } from "@/lib/utils/format";

interface VillaCardProps {
  villa: VillaEntity;
}

function getOwnerInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "OW";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function CardOwnerAvatar({
  name,
  avatarUrl,
}: {
  name: string;
  avatarUrl: string | null;
}) {
  const [hasError, setHasError] = useState(false);

  if (avatarUrl && !hasError) {
    return (
      <img
        key={avatarUrl}
        src={avatarUrl}
        alt={`Avatar ${name}`}
        width={24}
        height={24}
        onError={() => setHasError(true)}
        className="h-6 w-6 shrink-0 rounded-full border border-border-soft object-cover"
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-teal-primary/20 bg-teal-tint text-[10px] font-bold text-teal-hover"
    >
      {getOwnerInitials(name)}
    </span>
  );
}

export function VillaCard({ villa }: VillaCardProps) {
  const router = useRouter();
  const { data: session } = useSession();
  const isOwnerorAdmin = session?.user?.role === "OWNER" || session?.user?.role === "ADMIN";

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isOpeningChat, setIsOpeningChat] = useState(false);

  const photos = villa.photos;
  const totalPhotos = photos.length;
  const safeIndex = totalPhotos > 0 ? currentIndex % totalPhotos : 0;
  const activePhoto = totalPhotos > 0 ? photos[safeIndex] : null;

  const ownerName = villa.owner?.fullName ?? "Pemilik Terverifikasi";
  const ownerAvatar = villa.owner?.avatar ?? null;
  const detailHref = `/villas/${encodeURIComponent(villa.slug)}`;

  function handlePrevPhoto(event: React.MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();
    if (totalPhotos <= 1) return;
    setCurrentIndex((prev) => (prev === 0 ? totalPhotos - 1 : prev - 1));
  }

  function handleNextPhoto(event: React.MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();
    if (totalPhotos <= 1) return;
    setCurrentIndex((prev) => (prev === totalPhotos - 1 ? 0 : prev + 1));
  }

  async function handleStartChat(event: React.MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();
    if (isOwnerorAdmin) return;

    if (!session?.user) {
      router.push(`/login?callbackUrl=${encodeURIComponent(detailHref)}`);
      return;
    }

    try {
      setIsOpeningChat(true);
      const response = await fetch("/api/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ villaId: villa.id }),
      });

      if (response.ok) {
        const result = await response.json();
        const conversationId = result?.data?.id;
        if (conversationId) {
          router.push(`/conversations?id=${encodeURIComponent(conversationId)}`);
          return;
        }
      }
      router.push(`/conversations?villaId=${encodeURIComponent(villa.id)}`);
    } catch {
      router.push(`/conversations?villaId=${encodeURIComponent(villa.id)}`);
    } finally {
      setIsOpeningChat(false);
    }
  }

  return (
    <article className="group relative overflow-hidden rounded-xl border border-border-soft bg-white p-3.5 shadow-[0_1px_3px_rgba(19,42,46,0.05)] transition-colors hover:border-teal-primary/40 sm:p-4">
      {/* Aksen Geometris Sudut Kanan */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 h-36 w-44 overflow-hidden rounded-tr-xl"
      >
        <div className="absolute -top-8 -right-12 h-44 w-44 rotate-12 rounded-bl-[48px] bg-teal-tint/65" />
      </div>

      <div className="relative flex flex-col gap-4 lg:flex-row">
        {/* Kolom Kiri: Carousel Foto Properti */}
        <div className="relative h-52 w-full shrink-0 overflow-hidden rounded-lg bg-teal-mist sm:h-56 lg:h-[210px] lg:w-[290px]">
          {activePhoto ? (
            <img
              src={activePhoto.photoUrl}
              alt={`${villa.name} - Foto ${safeIndex + 1}`}
              width={480}
              height={320}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-teal-primary">
              <Building2 aria-hidden="true" className="h-8 w-8" />
              <span className="text-xs font-medium text-pine-muted">
                Foto belum tersedia
              </span>
            </div>
          )}

          {totalPhotos > 1 && (
            <>
              <button
                type="button"
                aria-label={`Foto sebelumnya untuk ${villa.name}`}
                onClick={handlePrevPhoto}
                className="absolute top-1/2 left-2.5 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-pine-dark/70 text-white transition-colors hover:bg-pine-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <ChevronLeft aria-hidden="true" className="h-4 w-4" />
              </button>

              <button
                type="button"
                aria-label={`Foto berikutnya untuk ${villa.name}`}
                onClick={handleNextPhoto}
                className="absolute top-1/2 right-2.5 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-pine-dark/70 text-white transition-colors hover:bg-pine-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <ChevronRight aria-hidden="true" className="h-4 w-4" />
              </button>

              {/* Kapsul Indikator Titik Ringkas (h-fit) */}
              <div className="absolute bottom-2.5 left-2.5 flex h-fit items-center gap-1 rounded-full bg-pine-dark/70 px-2 py-1">
                {photos.slice(0, 5).map((photo, idx) => {
                  const isSelected = idx === safeIndex;
                  return (
                    <button
                      key={photo.id}
                      type="button"
                      aria-label={`Pilih foto ${idx + 1}`}
                      aria-pressed={isSelected}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setCurrentIndex(idx);
                      }}
                      className={`h-1.5 cursor-pointer rounded-full transition-all ${isSelected
                          ? "w-3.5 bg-white"
                          : "w-1.5 bg-white/55 hover:bg-white/85"
                        }`}
                    />
                  );
                })}
              </div>

              <span className="absolute right-2.5 bottom-2.5 rounded-md bg-pine-dark/75 px-2 py-0.5 text-[11px] font-semibold text-white tabular-nums">
                {safeIndex + 1}/{totalPhotos}
              </span>
            </>
          )}
        </div>

        {/* Kolom Tengah: Spesifikasi, Judul, Alamat, Fasilitas & Info Owner */}
        <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
          <div>
            <p className="text-xs font-medium text-pine-muted">
              {villa.bedroomCount} Kamar Tidur &middot; {villa.bathroomCount}{" "}
              Kamar Mandi &middot; Maks. {villa.guestCapacity} Tamu
            </p>

            <h2 className="mt-1 text-lg font-bold text-pine-dark transition-colors group-hover:text-teal-primary sm:text-xl">
              <Link
                href={detailHref}
                className="focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
              >
                {villa.name}
              </Link>
            </h2>

            {/* review */}
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              {villa.reviewCount && villa.reviewCount > 0 && villa.averageRating ? (
                <span className="inline-flex items-center gap-1 rounded-md border border-amber-300 bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-900">
                  <Star
                    aria-hidden="true"
                    className="h-3.5 w-3.5 fill-amber-500 text-amber-500"
                  />
                  <span>{villa.averageRating.toFixed(1)}</span>
                  <span className="font-medium text-amber-800">
                    ({villa.reviewCount} ulasan)
                  </span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-md border border-border-soft bg-surface-page px-2 py-0.5 text-xs font-medium text-pine-muted">
                  <Star aria-hidden="true" className="h-3.5 w-3.5 text-pine-muted" />
                  <span>Baru • Belum ada ulasan</span>
                </span>
              )}
            </div>

            <p className="mt-1 flex items-center gap-1.5 text-xs text-pine-muted sm:text-[13px]">
              <MapPin
                aria-hidden="true"
                className="h-3.5 w-3.5 shrink-0 text-teal-primary"
              />
              <span className="line-clamp-1">{villa.address}</span>
            </p>

            {villa.facilities.length > 0 && (
              <p className="mt-2.5 line-clamp-1 text-xs font-medium text-pine-muted">
                {villa.facilities
                  .slice(0, 4)
                  .map((f) => f.name)
                  .join(" · ")}
              </p>
            )}
          </div>

          {/* Baris Bawah: Info Owner (Avatar + Nama) & Kebijakan Pembatalan */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border-soft/80 pt-3">
            <div className="flex min-w-0 items-center gap-2">
              <CardOwnerAvatar name={ownerName} avatarUrl={ownerAvatar} />
              <div className="min-w-0 text-xs">
                <span className="text-pine-muted">Dikelola oleh </span>
                <span className="truncate font-semibold text-pine-dark">
                  {ownerName}
                </span>
              </div>
            </div>

            {villa.cancellationDeadlineDays > 0 && (
              <p className="text-xs font-semibold text-teal-hover">
                Pembatalan gratis s.d. H-{villa.cancellationDeadlineDays}
              </p>
            )}
          </div>
        </div>

        {/* Kolom Kanan: Badge Terverifikasi, Tarif & Tombol Aksi */}
        <div className="flex shrink-0 flex-row items-end justify-between gap-3 border-t border-border-soft pt-3 lg:w-56 lg:flex-col lg:items-end lg:border-t-0 lg:pt-0">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-primary px-3 py-1 text-xs font-semibold text-white shadow-xs">
            <ShieldCheck aria-hidden="true" className="h-3.5 w-3.5" />
            <span>Pemilik Terverifikasi</span>
          </span>

          <div className="flex flex-col items-end gap-2.5">
            <div className="text-right">
              <p className="text-[11px] font-medium text-pine-muted">
                Mulai dari
              </p>
              <p className="text-lg font-bold text-terracotta-accent tabular-nums sm:text-xl">
                {formatRupiah(villa.pricePerNight)}
              </p>
              <p className="text-[11px] text-pine-muted">per malam</p>
            </div>

            <div className="flex items-center gap-2">
              {!isOwnerorAdmin && (
                <button
                  type="button"
                  onClick={handleStartChat}
                  disabled={isOpeningChat}
                  aria-label={`Chat pemilik ${villa.name}`}
                  title="Tanya atau negosiasi harga dengan pemilik"
                  className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-border-soft bg-teal-mist/60 text-teal-hover transition-colors hover:border-teal-primary/40 hover:bg-teal-tint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary disabled:opacity-60"
                >
                  <MessageCircleMore aria-hidden="true" className="h-5 w-5" />
                </button>
              )}

              <Link
                href={detailHref}
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-teal-primary px-4 text-xs font-semibold text-white transition-colors hover:bg-teal-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary sm:text-sm"
              >
                {isOwnerorAdmin ? "Lihat Detail Villa" : "Reservasi & Survey"}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}