"use client";

import { useSession } from "next-auth/react";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Clock,
  List,
  RefreshCw,
  RotateCcw,
  Users,
} from "lucide-react";
import { useVillas } from "../hooks/use-villas";
import { HeroSearchValues, VillaHeroSearch } from "./villa-hero-search";
import {
  FacilityOption,
  LocationOption,
  PRICE_RANGE_MAX,
  PRICE_RANGE_MIN,
  SidebarFilterState,
  VillaFilterSidebar,
} from "./villa-filter-sidebar";
import { VillaCard } from "./villa-card";
import { formatRupiah } from "@/lib/utils/format";

type SortOption = "newest" | "price_asc" | "price_desc" | "capacity_desc";

const SORT_LABELS: Record<SortOption, string> = {
  newest: "Terbaru",
  price_asc: "Harga Terendah",
  price_desc: "Harga Tertinggi",
  capacity_desc: "Kapasitas Terbesar",
};

const DEFAULT_SIDEBAR_FILTERS: SidebarFilterState = {
  minPrice: PRICE_RANGE_MIN,
  maxPrice: PRICE_RANGE_MAX,
  minBedrooms: null,
  selectedLocation: "",
  selectedFacilityIds: [],
};

/**
 * Mengekstrak nama area/kota utama dari field `address` villa terdaftar
 * agar opsi dropdown lokasi selalu sesuai dengan inventaris nyata.
 */
function extractRegisteredArea(address: string): string {
  const cleanedSegments = address
    .split(",")
    .map((part) => part.replace(/\b\d{5}\b/g, "").trim())
    .filter(Boolean)
    .filter(
      (part) =>
        !/^(jl\.?|jalan|gg\.?|gang|no\.?|nomor|blok|rt\.?|rw\.?)\b/i.test(part)
    );

  if (cleanedSegments.length === 0) {
    return address.trim();
  }
  if (cleanedSegments.length === 1) {
    return cleanedSegments[0];
  }
  // Ambil segmen kecamatan/kota sebelum provinsi (atau segmen kedua jika 2 bagian)
  return cleanedSegments.length >= 3
    ? cleanedSegments[cleanedSegments.length - 2]
    : cleanedSegments[0];
}

export function VillaCatalogView() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const { data: session } = useSession();
  const isOwner = session?.user?.role === "OWNER";

  const initialKeyword =
    searchParams.get("keyword") ?? searchParams.get("query") ?? "";

  const [heroValues, setHeroValues] = useState<HeroSearchValues>({
    keyword: initialKeyword,
    checkInDate: searchParams.get("checkIn") ?? "",
    checkOutDate: searchParams.get("checkOut") ?? "",
    minGuests: searchParams.get("guests") ?? "",
  });

  useEffect(() => {
    setHeroValues({
      keyword: searchParams.get("keyword") ?? searchParams.get("query") ?? "",
      checkInDate: searchParams.get("checkIn") ?? "",
      checkOutDate: searchParams.get("checkOut") ?? "",
      minGuests: searchParams.get("guests") ?? "",
    });
  }, [searchParams]);

  const [sidebarFilters, setSidebarFilters] = useState<SidebarFilterState>({
    ...DEFAULT_SIDEBAR_FILTERS,
    selectedLocation: searchParams.get("location") ?? "",
  });
  const [viewMode, setViewMode] = useState<"list" | "map">("list");
  const [sortBy, setSortBy] = useState<SortOption>("newest");

  const trimmedKeyword = heroValues.keyword.trim();

  // Katalog lengkap untuk membentuk daftar lokasi dan fasilitas yang terdaftar
  const { data: allPublishedVillas } = useVillas();

  const {
    data: villas,
    isLoading,
    isError,
    error,
    refetch,
  } = useVillas({
    query: trimmedKeyword || undefined,
    minPrice:
      sidebarFilters.minPrice > PRICE_RANGE_MIN
        ? sidebarFilters.minPrice
        : undefined,
    maxPrice:
      sidebarFilters.maxPrice < PRICE_RANGE_MAX
        ? sidebarFilters.maxPrice
        : undefined,
    minGuests: heroValues.minGuests ? Number(heroValues.minGuests) : undefined,
    facilityIds:
      sidebarFilters.selectedFacilityIds.length > 0
        ? sidebarFilters.selectedFacilityIds
        : undefined,
  });

  const availableLocations = useMemo<LocationOption[]>(() => {
    const source = allPublishedVillas ?? villas ?? [];
    const counts = new Map<string, number>();

    for (const villa of source) {
      const area = extractRegisteredArea(villa.address);
      if (!area) continue;
      counts.set(area, (counts.get(area) ?? 0) + 1);
    }

    return Array.from(counts.entries())
      .map(([area, count]) => ({
        value: area,
        label: area,
        count,
      }))
      .sort((a, b) => a.label.localeCompare(b.label, "id-ID"));
  }, [allPublishedVillas, villas]);

  const availableFacilities = useMemo<FacilityOption[]>(() => {
    const source = allPublishedVillas ?? villas ?? [];
    const map = new Map<string, string>();
    for (const villa of source) {
      for (const fac of villa.facilities) {
        map.set(fac.facilityId, fac.name);
      }
    }
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [allPublishedVillas, villas]);

  const displayedVillas = useMemo(() => {
    if (!villas) return [];
    const keywordLower = trimmedKeyword.toLowerCase();
    const locationLower = sidebarFilters.selectedLocation.trim().toLowerCase();

    const filtered = villas.filter((villa) => {
      if (
        sidebarFilters.minBedrooms !== null &&
        villa.bedroomCount < sidebarFilters.minBedrooms
      ) {
        return false;
      }

      if (
        locationLower &&
        !villa.address.toLowerCase().includes(locationLower)
      ) {
        return false;
      }

      if (keywordLower) {
        const matchesKeyword =
          villa.name.toLowerCase().includes(keywordLower) ||
          villa.description.toLowerCase().includes(keywordLower) ||
          villa.address.toLowerCase().includes(keywordLower) ||
          villa.facilities.some((fac) =>
            fac.name.toLowerCase().includes(keywordLower)
          );
        if (!matchesKeyword) return false;
      }

      return true;
    });

    const sorted = [...filtered];
    if (sortBy === "price_asc") {
      sorted.sort((a, b) => a.pricePerNight - b.pricePerNight);
    } else if (sortBy === "price_desc") {
      sorted.sort((a, b) => b.pricePerNight - a.pricePerNight);
    } else if (sortBy === "capacity_desc") {
      sorted.sort((a, b) => b.guestCapacity - a.guestCapacity);
    }
    return sorted;
  }, [
    villas,
    sidebarFilters.minBedrooms,
    sidebarFilters.selectedLocation,
    trimmedKeyword,
    sortBy,
  ]);

  function syncUrlParams(
    nextHero: HeroSearchValues,
    nextLocation: string = sidebarFilters.selectedLocation
  ) {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("query");

    if (nextHero.keyword.trim()) {
      params.set("keyword", nextHero.keyword.trim());
    } else {
      params.delete("keyword");
    }

    if (nextLocation.trim()) {
      params.set("location", nextLocation.trim());
    } else {
      params.delete("location");
    }

    if (nextHero.checkInDate) {
      params.set("checkIn", nextHero.checkInDate);
    } else {
      params.delete("checkIn");
    }

    if (nextHero.checkOutDate) {
      params.set("checkOut", nextHero.checkOutDate);
    } else {
      params.delete("checkOut");
    }

    if (nextHero.minGuests) {
      params.set("guests", nextHero.minGuests);
    } else {
      params.delete("guests");
    }

    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  function handleHeroSearch(nextHero: HeroSearchValues) {
    setHeroValues(nextHero);
    syncUrlParams(nextHero, sidebarFilters.selectedLocation);
  }

  function handleSidebarChange(nextSidebar: SidebarFilterState) {
    setSidebarFilters(nextSidebar);
    if (nextSidebar.selectedLocation !== sidebarFilters.selectedLocation) {
      syncUrlParams(heroValues, nextSidebar.selectedLocation);
    }
  }

  function handleResetAll() {
    const clearedHero: HeroSearchValues = {
      keyword: "",
      checkInDate: "",
      checkOutDate: "",
      minGuests: "",
    };
    setHeroValues(clearedHero);
    setSidebarFilters(DEFAULT_SIDEBAR_FILTERS);
    setSortBy("newest");
    syncUrlParams(clearedHero, "");
  }

  const emptyStateHeading = useMemo(() => {
    const selectedLoc = sidebarFilters.selectedLocation.trim();
    if (trimmedKeyword && selectedLoc) {
      return `Tidak ada villa yang cocok dengan "${trimmedKeyword}" di wilayah ${selectedLoc}`;
    }
    if (trimmedKeyword) {
      return `Tidak ada villa yang cocok dengan kata kunci "${trimmedKeyword}"`;
    }
    if (selectedLoc) {
      return `Tidak ada villa yang tersedia di wilayah ${selectedLoc}`;
    }
    return "Tidak ada villa yang sesuai dengan kriteria filter";
  }, [trimmedKeyword, sidebarFilters.selectedLocation]);

  return (
    <div>
      <VillaHeroSearch values={heroValues} onSearch={handleHeroSearch} />

      {/* Area Konten Dua Kolom: Sidebar 25% + Daftar Produk 75% */}
      <main className="app-container mt-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Kolom Kiri (25% / 3 kolom) */}
          <div className="lg:col-span-3">
            <VillaFilterSidebar
              filters={sidebarFilters}
              availableLocations={availableLocations}
              availableFacilities={availableFacilities}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              onChange={handleSidebarChange}
              onReset={handleResetAll}
            />
          </div>

          {/* Kolom Kanan (75% / 9 kolom) */}
          <div className="space-y-4 lg:col-span-9">
            <div className="flex flex-col justify-between gap-3 border-b border-border-soft pb-3 sm:flex-row sm:items-end">
              <div>
                <h2 className="text-[20px] leading-tight font-bold text-pine-dark">
                  Daftar Villa Terverifikasi
                </h2>
                <p className="mt-1 text-xs text-pine-muted">
                  {isLoading
                    ? "Memuat daftar properti..."
                    : `Menampilkan ${displayedVillas.length} properti yang tersedia`}
                </p>
              </div>

              <div
                role="group"
                aria-label="Urutkan daftar villa"
                className="flex flex-wrap items-center gap-1"
              >
                <span className="mr-1.5 text-xs font-medium text-pine-muted">
                  Urutkan:
                </span>
                {(Object.keys(SORT_LABELS) as SortOption[]).map((option) => {
                  const active = sortBy === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSortBy(option)}
                      className={`inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-lg border px-3 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary ${active
                        ? "border-teal-primary bg-white font-bold text-teal-primary"
                        : "border-transparent bg-transparent font-medium text-pine-muted hover:bg-white hover:text-pine-dark"
                        }`}
                    >
                      <SortOptionIcon option={option} />
                      <span>{SORT_LABELS[option]}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {isLoading && (
              <div role="status" aria-live="polite" className="space-y-4">
                <span className="sr-only">Memuat daftar villa...</span>
                {[1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className="grid grid-cols-1 gap-4 rounded-xl border border-border-soft bg-white p-4 md:grid-cols-12"
                  >
                    <div className="aspect-[16/10] animate-pulse rounded-lg bg-teal-mist md:col-span-4" />
                    <div className="space-y-3 md:col-span-5">
                      <div className="h-4 w-1/3 animate-pulse rounded bg-teal-mist" />
                      <div className="h-6 w-4/5 animate-pulse rounded bg-teal-mist" />
                      <div className="h-4 w-2/3 animate-pulse rounded bg-teal-mist" />
                    </div>
                    <div className="space-y-3 md:col-span-3">
                      <div className="h-8 w-full animate-pulse rounded bg-teal-mist" />
                      <div className="h-11 w-full animate-pulse rounded-lg bg-teal-mist" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {isError && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-white p-6 text-center"
              >
                <h3 className="text-base font-bold text-pine-dark">
                  Gagal memuat daftar villa
                </h3>
                <p className="mt-1 text-sm text-pine-muted">
                  {error instanceof Error
                    ? error.message
                    : "Terjadi gangguan koneksi ke server."}
                </p>
                <button
                  type="button"
                  onClick={() => refetch()}
                  className="mt-4 inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-lg bg-teal-primary px-5 text-sm font-bold text-white transition-colors hover:bg-teal-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pine-dark"
                >
                  <RefreshCw aria-hidden="true" className="h-4 w-4" />
                  <span>Coba Lagi</span>
                </button>
              </div>
            )}

            {!isLoading && !isError && displayedVillas.length === 0 && (
              <div className="rounded-xl border border-border-soft bg-white p-8 text-center">
                <h3 className="text-base font-bold text-pine-dark">
                  {emptyStateHeading}
                </h3>
                <p className="mt-1.5 text-sm text-pine-muted">
                  Coba ubah kata kunci, pilih wilayah terdaftar lain, atau atur ulang seluruh filter pencarian.
                </p>
                <button
                  type="button"
                  onClick={handleResetAll}
                  className="mt-4 inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-lg bg-teal-primary px-5 text-sm font-bold text-white transition-colors hover:bg-teal-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pine-dark"
                >
                  <RotateCcw aria-hidden="true" className="h-4 w-4" />
                  <span>Reset Semua Filter</span>
                </button>
              </div>
            )}

            {!isLoading && !isError && displayedVillas.length > 0 && (
              <>
                {viewMode === "list" ? (
                  <div className="space-y-4">
                    {displayedVillas.map((villa) => (
                      <VillaCard key={villa.id} villa={villa} />
                    ))}
                  </div>
                ) : (
                  <section
                    aria-label="Sebaran koordinat lokasi villa"
                    className="rounded-xl border border-border-soft bg-white p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-soft pb-3.5">
                      <div>
                        <h3 className="text-base font-bold text-pine-dark">
                          Sebaran Lokasi &amp; Koordinat Villa
                        </h3>
                        <p className="mt-0.5 text-xs text-pine-muted">
                          {isOwner
                            ? "Titik koordinat properti terverifikasi yang tayang di katalog publik."
                            : "Titik koordinat properti terverifikasi untuk membantu perencanaan rute survey Anda."}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setViewMode("list")}
                        className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg border border-teal-primary px-3.5 text-xs font-bold text-teal-primary transition-colors hover:bg-teal-tint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
                      >
                        <List aria-hidden="true" className="h-4 w-4" />
                        <span>Kembali ke Tampilan Kartu</span>
                      </button>
                    </div>

                    <div className="mt-3 divide-y divide-border-soft">
                      {displayedVillas.map((villa) => (
                        <div
                          key={villa.id}
                          className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
                        >
                          <div>
                            <h4 className="text-sm font-bold text-pine-dark">
                              {villa.name}
                            </h4>
                            <p className="text-xs text-pine-muted">
                              {villa.address}
                            </p>
                            <p className="mt-1 text-xs font-medium text-teal-primary">
                              {villa.latitude !== null &&
                                villa.longitude !== null
                                ? `Koordinat GPS: ${villa.latitude}, ${villa.longitude}`
                                : "Koordinat GPS dibagikan setelah pengajuan survey"}
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-sm font-bold text-terracotta-accent">
                              {formatRupiah(villa.pricePerNight)} / malam
                            </span>
                            <Link
                              href={`/villas/${villa.slug}`}
                              className={`inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-lg px-4 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${isOwner
                                  ? "border border-teal-primary bg-white text-teal-primary hover:bg-teal-tint focus-visible:outline-teal-primary"
                                  : "bg-teal-primary text-white hover:bg-teal-hover focus-visible:outline-pine-dark"
                                }`}
                            >
                              <span>{isOwner ? "Lihat Detail Villa" : "Reservasi & Survey"}</span>
                              <ArrowUpRight
                                aria-hidden="true"
                                strokeWidth={2.25}
                                className="h-3.5 w-3.5 shrink-0"
                              />
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                )}
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

function SortOptionIcon({ option }: { option: SortOption }) {
  if (option === "newest") {
    return <Clock aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />;
  }
  if (option === "price_asc") {
    return <ArrowDown aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />;
  }
  if (option === "price_desc") {
    return <ArrowUp aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />;
  }
  return <Users aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />;
}