"use client";

import { useState } from "react";
import { ChevronDown, MapPin } from "lucide-react";
import { formatRupiah } from "@/lib/utils/format";

export const PRICE_RANGE_MIN = 0;
export const PRICE_RANGE_MAX = 10000000;

export interface SidebarFilterState {
  minPrice: number;
  maxPrice: number;
  minBedrooms: number | null;
  selectedLocation: string;
  selectedFacilityIds: string[];
}

export interface FacilityOption {
  id: string;
  name: string;
}

export interface LocationOption {
  value: string;
  label: string;
  count: number;
}

interface VillaFilterSidebarProps {
  filters: SidebarFilterState;
  availableLocations: LocationOption[];
  availableFacilities: FacilityOption[];
  viewMode: "list" | "map";
  onViewModeChange: (mode: "list" | "map") => void;
  onChange: (next: SidebarFilterState) => void;
  onReset: () => void;
}

export function VillaFilterSidebar({
  filters,
  availableLocations,
  availableFacilities,
  viewMode,
  onViewModeChange,
  onChange,
  onReset,
}: VillaFilterSidebarProps) {
  const [openSections, setOpenSections] = useState({
    location: true,
    price: true,
    rooms: true,
    facilities: true,
  });
  const [showAllFacilities, setShowAllFacilities] = useState(false);

  function toggleSection(key: keyof typeof openSections) {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  function handleFacilityToggle(facilityId: string) {
    const exists = filters.selectedFacilityIds.includes(facilityId);
    const nextIds = exists
      ? filters.selectedFacilityIds.filter((id) => id !== facilityId)
      : [...filters.selectedFacilityIds, facilityId];
    onChange({ ...filters, selectedFacilityIds: nextIds });
  }

  const displayedFacilities = showAllFacilities
    ? availableFacilities
    : availableFacilities.slice(0, 4);

  return (
    <aside
      aria-label="Filter pencarian villa"
      className="space-y-4 lg:sticky lg:top-[84px]"
    >
      {/* Kartu Pratinjau Sebaran Lokasi */}
      <div className="relative h-28 overflow-hidden rounded-xl border border-border-soft bg-teal-tint">
        <svg
          aria-hidden="true"
          viewBox="0 0 320 112"
          className="h-full w-full object-cover"
        >
          <rect width="320" height="112" fill="var(--color-teal-tint)" />
          <path d="M0 32 L320 74" stroke="#FFFFFF" strokeWidth="7" />
          <path d="M90 0 L135 112" stroke="#FFFFFF" strokeWidth="6" />
          <path d="M235 0 L195 112" stroke="#FFFFFF" strokeWidth="5" />
          <rect
            x="20"
            y="54"
            width="54"
            height="36"
            rx="6"
            fill="var(--color-border-soft)"
          />
          <rect
            x="242"
            y="14"
            width="58"
            height="38"
            rx="6"
            fill="var(--color-border-soft)"
          />
        </svg>

        <div className="absolute inset-0 flex items-center justify-center bg-pine-dark/10">
          <button
            type="button"
            aria-pressed={viewMode === "map"}
            onClick={() =>
              onViewModeChange(viewMode === "list" ? "map" : "list")
            }
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg border border-teal-primary bg-white px-4 text-xs font-bold text-teal-primary shadow-[0_1px_3px_rgba(19,42,46,0.12)] transition-colors hover:bg-teal-tint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
          >
            <MapPin aria-hidden="true" className="h-4 w-4" />
            <span>
              {viewMode === "list" ? "Lihat Sebaran Lokasi" : "Kembali ke Daftar"}
            </span>
          </button>
        </div>
      </div>

      {/* Kartu Utama Filter */}
      <div className="rounded-xl border border-border-soft bg-white">
        <div className="flex items-center justify-between border-b border-border-soft px-4 py-3">
          <h2 className="text-sm font-bold text-pine-dark">Filter</h2>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex min-h-[44px] cursor-pointer items-center px-2 text-xs font-semibold text-teal-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
          >
            Reset Semua
          </button>
        </div>

        {/* 1. Lokasi Dinamis dari Villa Terdaftar */}
        {(availableLocations?.length ?? 0) > 0 && (
          <div className="border-b border-border-soft px-4 py-3.5">
            <button
              type="button"
              aria-expanded={openSections.location}
              onClick={() => toggleSection("location")}
              className="flex min-h-[44px] w-full cursor-pointer items-center justify-between text-left text-sm font-bold text-pine-dark"
            >
              <span>Lokasi Tersedia</span>
              <ChevronDown
                aria-hidden="true"
                className={`h-4 w-4 text-pine-muted transition-transform ${
                  openSections.location ? "rotate-180" : ""
                }`}
              />
            </button>

            {openSections.location && (
              <div className="mt-2">
                <label
                  htmlFor="sidebar-location-select"
                  className="block text-xs font-medium text-pine-muted"
                >
                  Pilih wilayah properti terdaftar
                </label>
                <select
                  id="sidebar-location-select"
                  value={filters.selectedLocation}
                  onChange={(event) =>
                    onChange({
                      ...filters,
                      selectedLocation: event.target.value,
                    })
                  }
                  className="mt-1.5 min-h-[44px] w-full cursor-pointer rounded-lg border border-border-soft bg-surface-page px-3 text-xs font-semibold text-pine-dark transition-colors focus:border-teal-primary focus:bg-white focus:outline-none"
                >
                  <option value="">Semua Lokasi Terdaftar</option>
                  {availableLocations.map((loc) => (
                    <option key={loc.value} value={loc.value}>
                      {loc.label} ({loc.count} villa)
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        )}

        {/* 2. Rentang Harga */}
        <div className="border-b border-border-soft px-4 py-3.5">
          <button
            type="button"
            aria-expanded={openSections.price}
            onClick={() => toggleSection("price")}
            className="flex min-h-[44px] w-full cursor-pointer items-center justify-between text-left text-sm font-bold text-pine-dark"
          >
            <span>Harga per Malam</span>
            <ChevronDown
              aria-hidden="true"
              className={`h-4 w-4 text-pine-muted transition-transform ${
                openSections.price ? "rotate-180" : ""
              }`}
            />
          </button>

          {openSections.price && (
            <div className="mt-2 space-y-3">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label
                    htmlFor="sidebar-min-price"
                    className="block text-xs font-medium text-pine-muted"
                  >
                    Minimum (IDR)
                  </label>
                  <input
                    id="sidebar-min-price"
                    type="number"
                    min={PRICE_RANGE_MIN}
                    max={filters.maxPrice}
                    step={50000}
                    value={filters.minPrice}
                    onChange={(event) =>
                      onChange({
                        ...filters,
                        minPrice: Math.max(
                          PRICE_RANGE_MIN,
                          Number(event.target.value)
                        ),
                      })
                    }
                    className="mt-1 min-h-[44px] w-full rounded-lg border border-border-soft bg-surface-page px-3 text-xs font-semibold text-pine-dark focus:border-teal-primary focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="sidebar-max-price"
                    className="block text-xs font-medium text-pine-muted"
                  >
                    Maksimum (IDR)
                  </label>
                  <input
                    id="sidebar-max-price"
                    type="number"
                    min={filters.minPrice}
                    max={PRICE_RANGE_MAX}
                    step={50000}
                    value={filters.maxPrice}
                    onChange={(event) =>
                      onChange({
                        ...filters,
                        maxPrice: Math.max(
                          filters.minPrice,
                          Number(event.target.value)
                        ),
                      })
                    }
                    className="mt-1 min-h-[44px] w-full rounded-lg border border-border-soft bg-surface-page px-3 text-xs font-semibold text-pine-dark focus:border-teal-primary focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="price-range-slider" className="sr-only">
                  Batas harga maksimum per malam
                </label>
                <input
                  id="price-range-slider"
                  type="range"
                  min={250000}
                  max={PRICE_RANGE_MAX}
                  step={50000}
                  value={filters.maxPrice}
                  onChange={(event) =>
                    onChange({
                      ...filters,
                      maxPrice: Number(event.target.value),
                    })
                  }
                  className="min-h-[36px] w-full cursor-pointer accent-teal-primary"
                />
                <div className="flex justify-between text-xs font-medium text-pine-muted">
                  <span>{formatRupiah(filters.minPrice)}</span>
                  <span>{formatRupiah(filters.maxPrice)}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 3. Jumlah Kamar Tidur */}
        <div
          className={`px-4 py-3.5 ${
            availableFacilities.length > 0 ? "border-b border-border-soft" : ""
          }`}
        >
          <button
            type="button"
            aria-expanded={openSections.rooms}
            onClick={() => toggleSection("rooms")}
            className="flex min-h-[44px] w-full cursor-pointer items-center justify-between text-left text-sm font-bold text-pine-dark"
          >
            <span>Jumlah Kamar Tidur</span>
            <ChevronDown
              aria-hidden="true"
              className={`h-4 w-4 text-pine-muted transition-transform ${
                openSections.rooms ? "rotate-180" : ""
              }`}
            />
          </button>

          {openSections.rooms && (
            <div className="mt-1 space-y-0.5">
              {[2, 3, 4, 5].map((count) => {
                const checked = filters.minBedrooms === count;
                return (
                  <label
                    key={count}
                    className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-lg px-1.5 text-sm text-pine-dark hover:bg-teal-mist"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        onChange({
                          ...filters,
                          minBedrooms: checked ? null : count,
                        })
                      }
                      className="h-4 w-4 cursor-pointer rounded border-border-soft accent-teal-primary"
                    />
                    <span>Minimal {count} Kamar Tidur</span>
                  </label>
                );
              })}
            </div>
          )}
        </div>

        {/* 4. Fasilitas Properti */}
        {availableFacilities.length > 0 && (
          <div className="px-4 py-3.5">
            <button
              type="button"
              aria-expanded={openSections.facilities}
              onClick={() => toggleSection("facilities")}
              className="flex min-h-[44px] w-full cursor-pointer items-center justify-between text-left text-sm font-bold text-pine-dark"
            >
              <span>Fasilitas Properti</span>
              <ChevronDown
                aria-hidden="true"
                className={`h-4 w-4 text-pine-muted transition-transform ${
                  openSections.facilities ? "rotate-180" : ""
                }`}
              />
            </button>

            {openSections.facilities && (
              <div className="mt-1 space-y-0.5">
                {displayedFacilities.map((facility) => {
                  const checked = filters.selectedFacilityIds.includes(
                    facility.id
                  );
                  return (
                    <label
                      key={facility.id}
                      className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-lg px-1.5 text-sm text-pine-dark hover:bg-teal-mist"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => handleFacilityToggle(facility.id)}
                        className="h-4 w-4 cursor-pointer rounded border-border-soft accent-teal-primary"
                      />
                      <span>{facility.name}</span>
                    </label>
                  );
                })}

                {availableFacilities.length > 4 && (
                  <button
                    type="button"
                    onClick={() => setShowAllFacilities((prev) => !prev)}
                    className="inline-flex min-h-[44px] cursor-pointer items-center px-1.5 text-xs font-semibold text-teal-primary hover:underline"
                  >
                    {showAllFacilities
                      ? "Tampilkan lebih sedikit"
                      : `Lihat semua (${availableFacilities.length})`}
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}