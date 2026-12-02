"use client";

import { useEffect, useState } from "react";
import { AlertCircle, Star, X } from "lucide-react";
import { useSubmitReview } from "../hooks/use-reviews";

interface CreateReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  reservationId: string;
  bookingCode: string;
  villaName: string;
  villaSlug?: string;
}

const RATING_LABELS: Record<number, string> = {
  1: "Sangat Kurang",
  2: "Kurang Memuaskan",
  3: "Cukup Baik",
  4: "Sangat Bagus",
  5: "Luar Biasa",
};

export function CreateReviewModal({
  isOpen,
  onClose,
  reservationId,
  bookingCode,
  villaName,
  villaSlug,
}: CreateReviewModalProps) {
  const [rating, setRating] = useState<number>(5);
  const [hoveredRating, setHoveredRating] = useState<number>(0);
  const [comment, setComment] = useState<string>("");
  const [clientError, setClientError] = useState<string | null>(null);

  const submitReview = useSubmitReview(villaSlug);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !submitReview.isPending) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose, submitReview.isPending]);

  if (!isOpen) return null;

  const activeRating = hoveredRating || rating;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setClientError(null);

    if (comment.trim().length < 10) {
      setClientError("Tuliskan komentar minimal 10 karakter agar bermanfaat bagi tamu lain.");
      return;
    }

    submitReview.mutate(
      {
        reservationId,
        rating,
        comment: comment.trim(),
      },
      {
        onSuccess: () => {
          setComment("");
          setRating(5);
          onClose();
        },
      }
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-pine-dark/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-border-soft bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-border-soft pb-4">
          <div>
            <span className="inline-block rounded-md bg-teal-tint px-2.5 py-0.5 font-mono text-xs font-bold text-teal-hover">
              {bookingCode}
            </span>
            <h2
              id="review-modal-title"
              className="mt-1.5 text-lg font-bold text-pine-dark"
            >
              Ulas Pengalaman Menginap Anda
            </h2>
            <p className="mt-0.5 text-sm text-pine-muted">{villaName}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitReview.isPending}
            aria-label="Tutup modal ulasan"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border-soft text-pine-muted hover:bg-teal-mist hover:text-pine-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
          >
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          <div>
            <span
              id="rating-group-label"
              className="block text-sm font-semibold text-pine-dark"
            >
              Penilaian Keseluruhan
            </span>
            <div
              role="radiogroup"
              aria-labelledby="rating-group-label"
              className="mt-2 flex flex-wrap items-center gap-2"
            >
              {[1, 2, 3, 4, 5].map((starValue) => {
                const selected = starValue <= activeRating;
                return (
                  <button
                    key={starValue}
                    type="button"
                    role="radio"
                    aria-checked={rating === starValue}
                    aria-label={`${starValue} bintang - ${RATING_LABELS[starValue]}`}
                    onMouseEnter={() => setHoveredRating(starValue)}
                    onMouseLeave={() => setHoveredRating(0)}
                    onClick={() => setRating(starValue)}
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-lg border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary ${
                      selected
                        ? "border-amber-300 bg-amber-50 text-amber-600"
                        : "border-border-soft bg-white text-pine-muted hover:bg-teal-mist"
                    }`}
                  >
                    <Star
                      aria-hidden="true"
                      className={`h-5 w-5 ${selected ? "fill-amber-500 text-amber-500" : ""}`}
                    />
                  </button>
                );
              })}

              <span className="ml-1 text-sm font-semibold text-teal-hover">
                {rating}/5 ({RATING_LABELS[rating]})
              </span>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="review-comment"
                className="text-sm font-semibold text-pine-dark"
              >
                Ceritakan Pengalaman Menginap Anda
              </label>
              <span className="text-xs text-pine-muted">
                {comment.trim().length}/1000
              </span>
            </div>
            <textarea
              id="review-comment"
              rows={4}
              maxLength={1000}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Bagikan kesan mengenai kebersihan villa, kenyamanan fasilitas, lokasi, atau keramahan pemilik..."
              className="mt-1.5 w-full rounded-xl border border-border-soft bg-surface-page px-3.5 py-2.5 text-sm text-pine-dark placeholder:text-pine-muted/70 focus:border-teal-primary focus:bg-white focus:outline-none"
            />
          </div>

          {(clientError || submitReview.isError) && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800"
            >
              <AlertCircle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                {clientError ||
                  (submitReview.error instanceof Error
                    ? submitReview.error.message
                    : "Gagal menyimpan ulasan.")}
              </span>
            </div>
          )}

          <div className="flex flex-col-reverse gap-2.5 border-t border-border-soft pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={submitReview.isPending}
              className="min-h-[44px] rounded-lg border border-border-soft bg-white px-4 text-sm font-semibold text-pine-dark hover:bg-teal-mist focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitReview.isPending}
              className="min-h-[44px] rounded-lg bg-teal-primary px-5 text-sm font-semibold text-white hover:bg-teal-hover disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
            >
              {submitReview.isPending ? "Mengirim Ulasan..." : "Kirim Ulasan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}