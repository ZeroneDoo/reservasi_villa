"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Search, Users, X } from "lucide-react";

export interface HeroSearchValues {
  keyword: string;
  checkInDate: string;
  checkOutDate: string;
  minGuests: string;
}

interface VillaHeroSearchProps {
  values: HeroSearchValues;
  onSearch: (nextValues: HeroSearchValues) => void;
}

export function VillaHeroSearch({ values, onSearch }: VillaHeroSearchProps) {
  const [keyword, setKeyword] = useState(values.keyword);
  const [checkInDate, setCheckInDate] = useState(values.checkInDate);
  const [checkOutDate, setCheckOutDate] = useState(values.checkOutDate);
  const [minGuests, setMinGuests] = useState(values.minGuests);

  useEffect(() => {
    setKeyword(values.keyword);
    setCheckInDate(values.checkInDate);
    setCheckOutDate(values.checkOutDate);
    setMinGuests(values.minGuests);
  }, [values]);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSearch({
      keyword,
      checkInDate,
      checkOutDate,
      minGuests,
    });
  }

  function handleClearKeyword() {
    setKeyword("");
    onSearch({
      keyword: "",
      checkInDate,
      checkOutDate,
      minGuests,
    });
  }

  const trimmedKeyword = values.keyword.trim();

  return (
    <div>
      {/* Header Band dengan Radial Wash Lembut Tanpa Teks Judul */}
      <section
        aria-label="Pencarian cepat villa"
        className="border-b border-border-soft/80 bg-surface-page [background-image:radial-gradient(circle_at_14%_20%,rgba(15,118,110,0.12),transparent_48%),radial-gradient(circle_at_86%_80%,rgba(184,74,39,0.08),transparent_48%)] py-7 sm:py-9"
      >
        <div className="app-container">
          <form
            onSubmit={handleSubmit}
            aria-label="Formulir pencarian villa"
            className="overflow-hidden rounded-2xl border border-white/90 bg-white shadow-[0_12px_36px_rgba(19,42,46,0.08)] ring-1 ring-border-soft/80"
          >
            <div className="grid grid-cols-1 divide-y divide-border-soft lg:grid-cols-12 lg:divide-x lg:divide-y-0">
              {/* Kata Kunci / Nama Villa (4 kolom) */}
              <div className="flex items-center gap-3 rounded-t-2xl px-4 py-3.5 transition-colors focus-within:bg-teal-mist/45 focus-within:ring-2 focus-within:ring-inset focus-within:ring-teal-primary lg:col-span-4 lg:rounded-l-2xl lg:rounded-tr-none">
                <Search
                  aria-hidden="true"
                  className="h-5 w-5 shrink-0 text-teal-primary"
                />
                <div className="min-w-0 flex-1">
                  <label
                    htmlFor="hero-keyword"
                    className="block text-xs font-medium text-pine-muted"
                  >
                    Kata Kunci atau Nama Villa
                  </label>
                  <input
                    id="hero-keyword"
                    name="keyword"
                    type="search"
                    value={keyword}
                    onChange={(event) => setKeyword(event.target.value)}
                    placeholder="Nama villa, kolam renang, dago..."
                    className="mt-0.5 min-h-[28px] w-full bg-transparent text-sm font-semibold text-pine-dark placeholder:font-normal placeholder:text-pine-muted focus:outline-none [&::-webkit-search-cancel-button]:hidden"
                  />
                </div>
                {keyword.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearKeyword}
                    aria-label="Hapus kata kunci pencarian"
                    className="inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-lg text-pine-muted transition-colors hover:bg-teal-tint hover:text-pine-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
                  >
                    <X aria-hidden="true" className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Tanggal Check-in & Check-out (4 kolom) */}
              <div className="grid grid-cols-2 divide-x divide-border-soft lg:col-span-4">
                <div className="px-4 py-3.5 transition-colors focus-within:bg-teal-mist/45 focus-within:ring-2 focus-within:ring-inset focus-within:ring-teal-primary">
                  <label
                    htmlFor="hero-checkin"
                    className="block text-xs font-medium text-pine-muted"
                  >
                    Tanggal Check-in
                  </label>
                  <input
                    id="hero-checkin"
                    type="date"
                    value={checkInDate}
                    onChange={(event) => setCheckInDate(event.target.value)}
                    className="mt-0.5 min-h-[28px] w-full bg-transparent text-sm font-semibold text-pine-dark focus:outline-none"
                  />
                </div>

                <div className="px-4 py-3.5 transition-colors focus-within:bg-teal-mist/45 focus-within:ring-2 focus-within:ring-inset focus-within:ring-teal-primary">
                  <label
                    htmlFor="hero-checkout"
                    className="block text-xs font-medium text-pine-muted"
                  >
                    Tanggal Check-out
                  </label>
                  <input
                    id="hero-checkout"
                    type="date"
                    value={checkOutDate}
                    onChange={(event) => setCheckOutDate(event.target.value)}
                    className="mt-0.5 min-h-[28px] w-full bg-transparent text-sm font-semibold text-pine-dark focus:outline-none"
                  />
                </div>
              </div>

              {/* Jumlah Tamu (2 kolom) */}
              <div className="flex items-center gap-3 px-4 py-3.5 transition-colors focus-within:bg-teal-mist/45 focus-within:ring-2 focus-within:ring-inset focus-within:ring-teal-primary lg:col-span-2">
                <Users
                  aria-hidden="true"
                  className="h-5 w-5 shrink-0 text-teal-primary"
                />
                <div className="w-full">
                  <label
                    htmlFor="hero-guests"
                    className="block text-xs font-medium text-pine-muted"
                  >
                    Kapasitas Tamu
                  </label>
                  <input
                    id="hero-guests"
                    type="number"
                    min={1}
                    max={50}
                    value={minGuests}
                    onChange={(event) => setMinGuests(event.target.value)}
                    placeholder="Contoh: 6"
                    className="mt-0.5 min-h-[28px] w-full bg-transparent text-sm font-semibold text-pine-dark placeholder:font-normal placeholder:text-pine-muted focus:outline-none"
                  />
                </div>
              </div>

              {/* Tombol Cari (2 kolom) */}
              <div className="p-2.5 lg:col-span-2">
                <button
                  type="submit"
                  className="flex h-full min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-teal-primary px-5 text-sm font-bold text-white shadow-[0_4px_14px_rgba(15,118,110,0.22)] transition-colors hover:bg-teal-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pine-dark"
                >
                  <Search aria-hidden="true" className="h-4 w-4 shrink-0" />
                  <span>Cari Villa</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>

      {/* Breadcrumb */}
      <div className="app-container">
        <nav
          aria-label="Breadcrumb"
          className="mt-3.5 flex flex-wrap items-center gap-1.5 text-xs text-pine-muted"
        >
          <Link
            href="/villas"
            className="rounded px-1 py-0.5 hover:text-teal-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
          >
            Beranda
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            href="/villas"
            className="rounded px-1 py-0.5 hover:text-teal-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
          >
            Katalog Villa
          </Link>
          {trimmedKeyword && (
            <>
              <span aria-hidden="true">/</span>
              <span className="font-semibold text-pine-dark">
                {trimmedKeyword}
              </span>
            </>
          )}
        </nav>
      </div>
    </div>
  );
}