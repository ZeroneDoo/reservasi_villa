"use client";

import { MessageSquareText, ShieldCheck, Star } from "lucide-react";
import { useVillaReviews } from "../hooks/use-reviews";

interface VillaReviewsSectionProps {
  villaSlug: string;
}

function formatReviewDate(isoDate: string) {
  return new Date(isoDate).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function VillaReviewsSection({ villaSlug }: VillaReviewsSectionProps) {
  const { data, isLoading, isError } = useVillaReviews(villaSlug);

  if (isLoading) {
    return (
      <section
        aria-busy="true"
        aria-label="Memuat ulasan tamu"
        className="rounded-2xl border border-border-soft bg-white p-6"
      >
        <div className="h-6 w-48 animate-pulse rounded bg-teal-mist" />
        <div className="mt-4 h-28 animate-pulse rounded-xl bg-teal-mist" />
      </section>
    );
  }

  if (isError || !data) {
    return null;
  }

  const starLevels: (5 | 4 | 3 | 2 | 1)[] = [5, 4, 3, 2, 1];

  return (
    <section
      id="ulasan-tamu"
      aria-labelledby="ulasan-tamu-heading"
      className="rounded-2xl border border-border-soft bg-white p-6 shadow-[0_1px_3px_rgba(19,42,46,0.05)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-soft pb-4">
        <div>
          <h2
            id="ulasan-tamu-heading"
            className="text-xl font-bold text-pine-dark"
          >
            Ulasan Tamu Terverifikasi
          </h2>
          <p className="mt-0.5 text-sm text-pine-muted">
            Hanya tamu dengan riwayat menginap selesai yang dapat menulis ulasan.
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-primary/25 bg-teal-tint px-3 py-1 text-xs font-semibold text-teal-hover">
          <ShieldCheck aria-hidden="true" className="h-4 w-4 text-teal-primary" />
          <span>100% Reservasi Terverifikasi</span>
        </span>
      </div>

      {data.reviewCount === 0 ? (
        <div className="mt-6 rounded-xl border border-border-soft bg-surface-page p-8 text-center">
          <MessageSquareText
            aria-hidden="true"
            className="mx-auto h-9 w-9 text-teal-primary"
          />
          <h3 className="mt-2.5 text-base font-bold text-pine-dark">
            Belum Ada Ulasan untuk Properti Ini
          </h3>
          <p className="mx-auto mt-1 max-w-md text-sm text-pine-muted">
            Jadilah tamu pertama yang membagikan pengalaman setelah menyelesaikan masa menginap di villa ini.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Ringkasan Skor & Distribusi */}
          <div className="rounded-xl border border-border-soft bg-surface-page p-5 lg:col-span-4">
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-bold text-pine-dark">
                {data.averageRating?.toFixed(1)}
              </span>
              <span className="text-sm font-semibold text-pine-muted">/ 5.0</span>
            </div>

            <div className="mt-2 flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  aria-hidden="true"
                  className={`h-4 w-4 ${
                    star <= Math.round(data.averageRating ?? 0)
                      ? "fill-amber-500 text-amber-500"
                      : "text-border-soft"
                  }`}
                />
              ))}
              <span className="ml-1.5 text-xs font-semibold text-pine-muted">
                ({data.reviewCount} ulasan)
              </span>
            </div>

            <div className="mt-5 space-y-2">
              {starLevels.map((level) => {
                const count = data.ratingCounts[level] ?? 0;
                const percentage =
                  data.reviewCount > 0
                    ? Math.round((count / data.reviewCount) * 100)
                    : 0;

                return (
                  <div key={level} className="flex items-center gap-2.5 text-xs">
                    <span className="w-8 font-semibold text-pine-dark">
                      {level} ★
                    </span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-border-soft">
                      <div
                        className="h-full rounded-full bg-teal-primary"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <span className="w-7 text-right font-medium text-pine-muted">
                      {count}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Daftar Ulasan Tamu */}
          <div className="space-y-4 lg:col-span-8">
            {data.reviews.map((review) => (
              <article
                key={review.id}
                className="rounded-xl border border-border-soft bg-white p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div
                      aria-hidden="true"
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-tint text-sm font-bold text-teal-hover"
                    >
                      {review.reviewerName.slice(0, 1).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-pine-dark">
                        {review.reviewerName}
                      </p>
                      <p className="text-xs text-pine-muted">
                        Menginap {review.stayPeriod} • Diulas {formatReviewDate(review.reviewDate)}
                      </p>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-900">
                    <Star
                      aria-hidden="true"
                      className="h-3.5 w-3.5 fill-amber-500 text-amber-500"
                    />
                    <span>{review.rating}.0</span>
                  </span>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-pine-dark">
                  {review.comment}
                </p>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}