"use client";

import { useState } from "react";
import { VillaSearchFilterDTO } from "@/data/dto/villa.dto";

interface VillaFilterBarProps {
  initialFilters: VillaSearchFilterDTO;
  onApplyFilters: (filters: VillaSearchFilterDTO) => void;
  onResetFilters: () => void;
}

export function VillaFilterBar({
  initialFilters,
  onApplyFilters,
  onResetFilters,
}: VillaFilterBarProps) {
  const [query, setQuery] = useState(initialFilters.query ?? "");
  const [minPrice, setMinPrice] = useState(
    initialFilters.minPrice !== undefined ? String(initialFilters.minPrice) : ""
  );
  const [maxPrice, setMaxPrice] = useState(
    initialFilters.maxPrice !== undefined ? String(initialFilters.maxPrice) : ""
  );
  const [minGuests, setMinGuests] = useState(
    initialFilters.minGuests !== undefined ? String(initialFilters.minGuests) : ""
  );

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    onApplyFilters({
      query: query.trim() || undefined,
      minPrice: minPrice ? Number(minPrice) : undefined,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
      minGuests: minGuests ? Number(minGuests) : undefined,
    });
  }

  function handleReset() {
    setQuery("");
    setMinPrice("");
    setMaxPrice("");
    setMinGuests("");
    onResetFilters();
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-label="Filter pencarian villa"
      className="rounded-xl border border-stone-200 bg-white p-4 sm:p-5"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <label
            htmlFor="filter-query"
            className="mb-1.5 block text-sm font-medium text-stone-800"
          >
            Lokasi atau Nama Villa
          </label>
          <input
            id="filter-query"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Contoh: Dago, Lembang, Ciumbuleuit"
            className="min-h-11 w-full rounded-lg border border-stone-300 bg-stone-50 px-3.5 text-sm text-stone-900 placeholder:text-stone-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
          />
        </div>

        <div>
          <label
            htmlFor="filter-min-price"
            className="mb-1.5 block text-sm font-medium text-stone-800"
          >
            Harga Minimum (Rp)
          </label>
          <input
            id="filter-min-price"
            type="number"
            min={0}
            step={50000}
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="500000"
            className="min-h-11 w-full rounded-lg border border-stone-300 bg-stone-50 px-3.5 text-sm text-stone-900 placeholder:text-stone-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
          />
        </div>

        <div>
          <label
            htmlFor="filter-max-price"
            className="mb-1.5 block text-sm font-medium text-stone-800"
          >
            Harga Maksimum (Rp)
          </label>
          <input
            id="filter-max-price"
            type="number"
            min={0}
            step={50000}
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="2000000"
            className="min-h-11 w-full rounded-lg border border-stone-300 bg-stone-50 px-3.5 text-sm text-stone-900 placeholder:text-stone-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
          />
        </div>

        <div>
          <label
            htmlFor="filter-min-guests"
            className="mb-1.5 block text-sm font-medium text-stone-800"
          >
            Minimal Tamu
          </label>
          <input
            id="filter-min-guests"
            type="number"
            min={1}
            max={50}
            value={minGuests}
            onChange={(e) => setMinGuests(e.target.value)}
            placeholder="4"
            className="min-h-11 w-full rounded-lg border border-stone-300 bg-stone-50 px-3.5 text-sm text-stone-900 placeholder:text-stone-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-end gap-3 border-t border-stone-200 pt-4">
        <button
          type="button"
          onClick={handleReset}
          className="min-h-11 cursor-pointer rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
        >
          Reset Filter
        </button>
        <button
          type="submit"
          className="min-h-11 cursor-pointer rounded-lg bg-emerald-900 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-900"
        >
          Cari Villa
        </button>
      </div>
    </form>
  );
}