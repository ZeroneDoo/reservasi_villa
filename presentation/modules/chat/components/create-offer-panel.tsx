"use client";

import { FormEvent, useEffect, useState } from "react";
import { Tag, X } from "lucide-react";

interface CreateOfferPanelProps {
  standardPrice: number;
  isSubmitting: boolean;
  errorMessage: string | null;
  onClose: () => void;
  onSubmit: (payload: {
    offeredPrice: number;
    validHours: number;
    notes?: string;
  }) => void;
}

function formatRupiah(amount: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function CreateOfferPanel({
  standardPrice,
  isSubmitting,
  errorMessage,
  onClose,
  onSubmit,
}: CreateOfferPanelProps) {
  const [discountAmount, setDiscountAmount] = useState<string>("");
  const [validHours, setValidHours] = useState<string>("24");
  const [notes, setNotes] = useState<string>("");
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const parsedDiscount = Number(discountAmount);
  const hasValidDiscount =
    discountAmount.trim() !== "" &&
    Number.isFinite(parsedDiscount) &&
    parsedDiscount > 0;

  const finalOfferedPrice =
    standardPrice > 0
      ? standardPrice - (hasValidDiscount ? parsedDiscount : 0)
      : 0;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLocalError(null);

    const parsedHours = Number(validHours);

    if (
      !discountAmount.trim() ||
      !Number.isFinite(parsedDiscount) ||
      parsedDiscount <= 0
    ) {
      setLocalError(
        "Masukkan nominal potongan harga per malam yang valid (minimal Rp 1.000)."
      );
      return;
    }

    if (standardPrice > 0 && parsedDiscount >= standardPrice) {
      setLocalError(
        `Nominal potongan harus lebih kecil dari tarif reguler (${formatRupiah(
          standardPrice
        )}).`
      );
      return;
    }

    if (finalOfferedPrice < 10000) {
      setLocalError(
        "Harga akhir penawaran setelah potongan minimal Rp 10.000 per malam."
      );
      return;
    }

    if (!Number.isFinite(parsedHours) || parsedHours < 1 || parsedHours > 168) {
      setLocalError("Masa berlaku penawaran harus antara 1 hingga 168 jam.");
      return;
    }

    onSubmit({
      offeredPrice: finalOfferedPrice,
      validHours: parsedHours,
      notes: notes.trim() || undefined,
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-label="Form penawaran harga khusus"
      className="border-t border-border-soft bg-teal-mist/60 p-4"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 text-sm font-bold text-pine-dark">
          <Tag aria-hidden="true" className="h-4 w-4 text-teal-primary" />
          <span>Kirim Penawaran Harga Khusus</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup form penawaran harga"
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-pine-muted hover:bg-white hover:text-pine-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
        >
          <X aria-hidden="true" className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div>
          <label
            htmlFor="offer-discount-input"
            className="block text-xs font-semibold text-pine-dark"
          >
            Nominal Potongan / Malam (Rp)
          </label>
          <input
            id="offer-discount-input"
            type="number"
            min={1000}
            step={1000}
            required
            placeholder="Contoh: 100000"
            value={discountAmount}
            onChange={(e) => setDiscountAmount(e.target.value)}
            className="mt-1 min-h-[44px] w-full rounded-lg border border-border-soft bg-white px-3 text-sm font-semibold text-pine-dark placeholder:font-normal placeholder:text-pine-muted focus:border-teal-primary focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teal-primary"
          />
        </div>

        <div>
          <label
            htmlFor="offer-hours-select"
            className="block text-xs font-semibold text-pine-dark"
          >
            Masa Berlaku
          </label>
          <select
            id="offer-hours-select"
            value={validHours}
            onChange={(e) => setValidHours(e.target.value)}
            className="mt-1 min-h-[44px] w-full rounded-lg border border-border-soft bg-white px-3 text-sm font-semibold text-pine-dark focus:border-teal-primary focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teal-primary"
          >
            <option value="6">6 Jam</option>
            <option value="12">12 Jam</option>
            <option value="24">24 Jam (1 Hari)</option>
            <option value="48">48 Jam (2 Hari)</option>
            <option value="72">72 Jam (3 Hari)</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="offer-notes-input"
            className="block text-xs font-semibold text-pine-dark"
          >
            Catatan Syarat (Opsional)
          </label>
          <input
            id="offer-notes-input"
            type="text"
            maxLength={250}
            placeholder="Misal: Minimal menginap 3 malam"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="mt-1 min-h-[44px] w-full rounded-lg border border-border-soft bg-white px-3 text-sm text-pine-dark placeholder:text-pine-muted focus:border-teal-primary focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teal-primary"
          />
        </div>
      </div>

      {/* Ringkasan Kalkulasi Harga Setelah Potongan */}
      {standardPrice > 0 && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border-soft bg-white px-3.5 py-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-pine-muted tabular-nums">
            <span>
              Tarif reguler:{" "}
              <strong className="font-semibold text-pine-dark">
                {formatRupiah(standardPrice)}
              </strong>
            </span>
            {hasValidDiscount && (
              <span>
                Potongan:{" "}
                <strong className="font-semibold text-terracotta-accent">
                  - {formatRupiah(parsedDiscount)}
                </strong>
              </span>
            )}
          </div>

          <div className="tabular-nums">
            <span className="text-pine-muted">Harga penawaran akhir: </span>
            <strong
              className={`text-sm font-bold ${
                finalOfferedPrice < 10000
                  ? "text-rose-700"
                  : "text-teal-primary"
              }`}
            >
              {finalOfferedPrice > 0
                ? `${formatRupiah(finalOfferedPrice)} / malam`
                : "Tidak valid"}
            </strong>
          </div>
        </div>
      )}

      {(localError || errorMessage) && (
        <p role="alert" className="mt-2.5 text-xs font-semibold text-rose-700">
          {localError || errorMessage}
        </p>
      )}

      <div className="mt-3 flex justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          className="min-h-[44px] rounded-lg border border-border-soft bg-white px-4 text-sm font-semibold text-pine-dark hover:bg-teal-tint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="min-h-[44px] rounded-lg bg-teal-primary px-5 text-sm font-semibold text-white hover:bg-teal-hover disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
        >
          {isSubmitting ? "Mengirim Penawaran..." : "Kirim Penawaran"}
        </button>
      </div>
    </form>
  );
}