"use client";

import { ChevronLeft, ChevronRight, Search } from "lucide-react";

export interface TableFilterTab {
  value: string;
  label: string;
  count?: number;
}

interface DashboardTableCardProps {
  title?: string;
  subtitle?: string;
  toolbarActions?: React.ReactNode;
  stackedFilters?: boolean;
  totalFilteredCount: number;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  filterTabs?: TableFilterTab[];
  activeFilter?: string;
  onFilterChange?: (value: string) => void;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  children: React.ReactNode;
}

export function DashboardTableCard({
  title,
  subtitle,
  toolbarActions,
  stackedFilters = false,
  totalFilteredCount,
  searchQuery,
  onSearchChange,
  searchPlaceholder = "Cari data...",
  filterTabs,
  activeFilter,
  onFilterChange,
  page,
  pageSize,
  onPageChange,
  children,
}: DashboardTableCardProps) {
  const totalPages = Math.max(1, Math.ceil(totalFilteredCount / pageSize));
  const safePage = Math.min(page, totalPages);
  const startIndex =
    totalFilteredCount === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endIndex = Math.min(safePage * pageSize, totalFilteredCount);

  const hasHeaderTitle = Boolean(title || subtitle);

  function renderFilterTabs() {
    if (!filterTabs || filterTabs.length === 0 || !onFilterChange) return null;

    return (
      <div
        role="tablist"
        aria-label={title ? `Filter ${title}` : "Filter status data"}
        className="flex flex-wrap items-center gap-1.5"
      >
        {filterTabs.map((tab) => {
          const isSelected = activeFilter === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => {
                onFilterChange(tab.value);
                onPageChange(1);
              }}
              className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-teal-primary ${
                isSelected
                  ? "bg-teal-primary font-semibold text-white"
                  : "font-medium text-pine-muted hover:bg-surface-page hover:text-pine-dark"
              }`}
            >
              <span>{tab.label}</span>
              {typeof tab.count === "number" && (
                <span
                  className={`rounded px-1.5 py-0.5 text-[10px] tabular-nums ${
                    isSelected
                      ? "bg-white/20 text-white"
                      : "bg-surface-page text-pine-muted"
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <section className="overflow-hidden rounded-xl border border-border-soft bg-white">
      {/* Toolbar Tabel */}
      {stackedFilters ? (
        <div className="space-y-3 border-b border-border-soft px-4 py-4 sm:px-5">
          {/* Baris 1: Search Keyword (diperbesar) & Aksi Kanan */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:w-80 md:w-[360px]">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-pine-muted"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  onPageChange(1);
                }}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                className="h-9 w-full rounded-lg border border-border-soft bg-surface-page/80 pr-3.5 pl-9 text-[13px] text-pine-dark placeholder:text-pine-muted/75 focus:border-teal-primary focus:bg-white focus:outline-none"
              />
            </div>

            {toolbarActions && (
              <div className="flex flex-wrap items-center gap-2">
                {toolbarActions}
              </div>
            )}
          </div>

          {/* Baris 2: Badge Filter Status di Bawah Search */}
          {renderFilterTabs()}
        </div>
      ) : (
        <div className="flex flex-col gap-3 border-b border-border-soft px-4 py-3.5 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
          {hasHeaderTitle && (
            <div className="min-w-0">
              {title && (
                <h2 className="text-sm font-semibold text-pine-dark">
                  {title}
                </h2>
              )}
              {subtitle && (
                <p className="mt-0.5 text-xs text-pine-muted">{subtitle}</p>
              )}
            </div>
          )}

          <div
            className={`flex flex-wrap items-center gap-2 ${
              !hasHeaderTitle ? "w-full justify-between" : ""
            }`}
          >
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-[210px] flex-1 sm:w-56 sm:flex-initial">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-pine-muted"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => {
                    onSearchChange(e.target.value);
                    onPageChange(1);
                  }}
                  placeholder={searchPlaceholder}
                  aria-label={searchPlaceholder}
                  className="h-8 w-full rounded-lg border border-border-soft bg-surface-page/80 pr-3 pl-8 text-xs text-pine-dark placeholder:text-pine-muted/75 focus:border-teal-primary focus:bg-white focus:outline-none"
                />
              </div>

              {renderFilterTabs()}
            </div>

            {toolbarActions && (
              <div className="flex flex-wrap items-center gap-2">
                {toolbarActions}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Isi Tabel */}
      <div>{children}</div>

      {/* Footer Paginasi Bernomor */}
      <div className="flex flex-col items-center justify-between gap-3 border-t border-border-soft px-4 py-3 text-xs text-pine-muted sm:flex-row sm:px-5">
        <p className="tabular-nums">
          Menampilkan{" "}
          <span className="font-semibold text-pine-dark">
            {startIndex}–{endIndex}
          </span>{" "}
          dari{" "}
          <span className="font-semibold text-pine-dark">
            {totalFilteredCount}
          </span>{" "}
          data
        </p>

        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => onPageChange(safePage - 1)}
            aria-label="Halaman sebelumnya"
            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border-soft bg-white text-pine-dark transition-colors hover:bg-surface-page disabled:opacity-40"
          >
            <ChevronLeft aria-hidden="true" className="h-3.5 w-3.5" />
          </button>

          {Array.from({ length: totalPages }, (_, idx) => idx + 1)
            .slice(0, 5)
            .map((pageNum) => {
              const isCurrent = pageNum === safePage;
              return (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => onPageChange(pageNum)}
                  aria-current={isCurrent ? "page" : undefined}
                  className={`inline-flex h-7 min-w-[28px] items-center justify-center rounded-md px-2 text-xs font-semibold tabular-nums transition-colors ${
                    isCurrent
                      ? "bg-teal-primary text-white"
                      : "text-pine-muted hover:bg-surface-page hover:text-pine-dark"
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => onPageChange(safePage + 1)}
            aria-label="Halaman berikutnya"
            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border-soft bg-white text-pine-dark transition-colors hover:bg-surface-page disabled:opacity-40"
          >
            <ChevronRight aria-hidden="true" className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
}

export function exportRowsToCsv(
  filename: string,
  headers: string[],
  rows: (string | number | null | undefined)[][]
) {
  const escapeCell = (val: string | number | null | undefined) => {
    const str = val == null ? "" : String(val);
    if (str.includes(",") || str.includes('"') || str.includes("\n")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const csvContent = [
    headers.map(escapeCell).join(","),
    ...rows.map((row) => row.map(escapeCell).join(",")),
  ].join("\n");

  const blob = new Blob([`\uFEFF${csvContent}`], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}