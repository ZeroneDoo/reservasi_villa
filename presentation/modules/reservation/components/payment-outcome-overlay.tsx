"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, RotateCcw, Volume2, VolumeX, X } from "lucide-react";
import {
  playPaymentFailureSound,
  playPaymentSuccessSound,
} from "@/lib/audio/payment-sound";

export interface PaymentOutcomeOverlayProps {
  outcome: "success" | "failed";
  bookingCode: string;
  amountFormatted: string;
  methodLabel: string;
  isMuted: boolean;
  onToggleMute: () => void;
  onClose: () => void;
}

export function PaymentOutcomeOverlay({
  outcome,
  bookingCode,
  amountFormatted,
  methodLabel,
  isMuted,
  onToggleMute,
  onClose,
}: PaymentOutcomeOverlayProps) {
  const router = useRouter();
  const isSuccess = outcome === "success";
  const [redirectSeconds, setRedirectSeconds] = useState(5);
  const [autoRedirectActive, setAutoRedirectActive] = useState(isSuccess);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    if (!isSuccess || !autoRedirectActive) return;

    const timer = setInterval(() => {
      setRedirectSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          router.push("/reservations");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isSuccess, autoRedirectActive, router]);

  function handleReplaySound() {
    if (isSuccess) {
      playPaymentSuccessSound();
    } else {
      playPaymentFailureSound();
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-outcome-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-pine-dark/55 p-4 backdrop-blur-[2px]"
    >
      <style>{`
        @keyframes vsRingExpand {
          0% { transform: scale(0.75); opacity: 0.75; }
          100% { transform: scale(1.48); opacity: 0; }
        }
        @keyframes vsPopIn {
          0% { transform: scale(0.55); opacity: 0; }
          65% { transform: scale(1.08); opacity: 1; }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes vsStrokeDraw {
          to { stroke-dashoffset: 0; }
        }
        @keyframes vsSparkFloat {
          0% { transform: translate(0, 0) scale(0.4); opacity: 0; }
          45% { opacity: 1; }
          100% { transform: translate(var(--tx), var(--ty)) scale(1); opacity: 0; }
        }
        @keyframes vsShakeX {
          0%, 100% { transform: translateX(0); }
          22% { transform: translateX(-6px); }
          45% { transform: translateX(6px); }
          68% { transform: translateX(-4px); }
          88% { transform: translateX(4px); }
        }
        .vs-ring-pulse {
          animation: vsRingExpand 1.6s cubic-bezier(0.16, 1, 0.3, 1) infinite;
        }
        .vs-badge-pop {
          animation: vsPopIn 0.45s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        .vs-check-draw {
          stroke-dasharray: 48;
          stroke-dashoffset: 48;
          animation: vsStrokeDraw 0.45s 0.18s ease-out forwards;
        }
        .vs-cross-draw {
          stroke-dasharray: 32;
          stroke-dashoffset: 32;
          animation: vsStrokeDraw 0.35s 0.15s ease-out forwards;
        }
        .vs-shake {
          animation: vsShakeX 0.45s 0.15s ease-in-out;
        }
        .vs-spark {
          animation: vsSparkFloat 1.1s 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        @media (prefers-reduced-motion: reduce) {
          .vs-ring-pulse,
          .vs-badge-pop,
          .vs-check-draw,
          .vs-cross-draw,
          .vs-shake,
          .vs-spark {
            animation: none !important;
            stroke-dashoffset: 0 !important;
            opacity: 1 !important;
            transform: none !important;
          }
          .vs-spark {
            display: none !important;
          }
        }
      `}</style>

      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-border-soft bg-white p-6 text-center shadow-[0_24px_60px_rgba(19,42,46,0.24)] sm:p-8">
        {/* Kontrol Suara & Tutup */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            {/* <button
              type="button"
              onClick={onToggleMute}
              aria-label={isMuted ? "Aktifkan efek suara" : "Bisukan efek suara"}
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-border-soft bg-teal-mist/60 text-pine-dark hover:bg-teal-tint focus-visible:outline-2 focus-visible:outline-teal-primary"
            >
              {isMuted ? (
                <VolumeX aria-hidden="true" className="h-4 w-4 text-pine-muted" />
              ) : (
                <Volume2 aria-hidden="true" className="h-4 w-4 text-teal-primary" />
              )}
            </button>
            <button
              type="button"
              onClick={handleReplaySound}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-border-soft px-3 text-xs font-semibold text-pine-muted hover:bg-teal-mist hover:text-pine-dark focus-visible:outline-2 focus-visible:outline-teal-primary"
            >
              <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
              <span>Putar Suara</span>
            </button> */}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela status"
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-pine-muted hover:bg-teal-mist hover:text-pine-dark focus-visible:outline-2 focus-visible:outline-teal-primary"
          >
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>

        {/* Emblema Animasi Pusat */}
        <div className="relative mx-auto mt-4 flex h-28 w-28 items-center justify-center">
          {isSuccess ? (
            <>
              <span
                aria-hidden="true"
                className="vs-ring-pulse absolute inset-2 rounded-full bg-teal-primary/25"
              />
              <span
                aria-hidden="true"
                style={{ "--tx": "-44px", "--ty": "-36px" } as React.CSSProperties}
                className="vs-spark absolute h-2.5 w-2.5 rounded-full bg-teal-primary"
              />
              <span
                aria-hidden="true"
                style={{ "--tx": "46px", "--ty": "-32px" } as React.CSSProperties}
                className="vs-spark absolute h-2 w-2 rounded-full bg-terracotta-accent"
              />
              <span
                aria-hidden="true"
                style={{ "--tx": "-48px", "--ty": "28px" } as React.CSSProperties}
                className="vs-spark absolute h-2 w-2 rounded-full bg-amber-500"
              />
              <span
                aria-hidden="true"
                style={{ "--tx": "44px", "--ty": "34px" } as React.CSSProperties}
                className="vs-spark absolute h-2.5 w-2.5 rounded-full bg-teal-hover"
              />

              <div className="vs-badge-pop relative flex h-20 w-20 items-center justify-center rounded-full bg-teal-primary text-white shadow-[0_10px_24px_rgba(15,118,110,0.35)]">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 40 40"
                  className="h-10 w-10 fill-none stroke-current"
                  strokeWidth={3.6}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M11 20.5L17.2 26.8L29.5 13.5" className="vs-check-draw" />
                </svg>
              </div>
            </>
          ) : (
            <>
              <span
                aria-hidden="true"
                className="vs-ring-pulse absolute inset-2 rounded-full bg-red-500/20"
              />
              <div className="vs-badge-pop vs-shake relative flex h-20 w-20 items-center justify-center rounded-full bg-red-600 text-white shadow-[0_10px_24px_rgba(220,38,38,0.3)]">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 40 40"
                  className="h-10 w-10 fill-none stroke-current"
                  strokeWidth={3.6}
                  strokeLinecap="round"
                >
                  <path d="M14 14L26 26" className="vs-cross-draw" />
                  <path d="M26 14L14 26" className="vs-cross-draw" />
                </svg>
              </div>
            </>
          )}
        </div>

        <h2
          id="payment-outcome-title"
          className="mt-4 text-xl font-bold text-pine-dark sm:text-2xl"
        >
          {isSuccess ? "Pembayaran Berhasil!" : "Pembayaran Gagal / Kedaluwarsa"}
        </h2>

        <p className="mt-1.5 text-sm text-pine-muted">
          {isSuccess
            ? "Reservasi villa Anda telah resmi terkonfirmasi."
            : "Batas waktu pembayaran berakhir atau transaksi dibatalkan."}
        </p>

        {/* Ringkasan Nominal */}
        <div className="mt-5 rounded-xl border border-border-soft bg-teal-mist/60 p-4 text-left text-xs">
          <div className="flex justify-between py-1">
            <span className="text-pine-muted">Kode Booking</span>
            <span className="font-mono font-bold text-pine-dark">{bookingCode}</span>
          </div>
          <div className="flex justify-between py-1">
            <span className="text-pine-muted">Metode</span>
            <span className="font-semibold text-pine-dark">{methodLabel}</span>
          </div>
          <div className="mt-1 flex justify-between border-t border-border-soft pt-2 text-sm">
            <span className="font-semibold text-pine-dark">Total</span>
            <span
              className={`font-bold ${
                isSuccess ? "text-teal-primary" : "text-red-700"
              }`}
            >
              {amountFormatted}
            </span>
          </div>
        </div>

        {/* Tombol Navigasi */}
        {isSuccess ? (
          <div className="mt-6 space-y-2.5">
            <button
              type="button"
              onClick={() => router.push("/reservations")}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-teal-primary px-5 text-sm font-semibold text-white transition-colors hover:bg-teal-hover focus-visible:outline-2 focus-visible:outline-teal-primary"
            >
              <span>
                {autoRedirectActive
                  ? `Ke Reservasi Saya (${redirectSeconds}d)`
                  : "Lihat Reservasi Saya"}
              </span>
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </button>

            {autoRedirectActive && (
              <button
                type="button"
                onClick={() => setAutoRedirectActive(false)}
                className="inline-flex min-h-[40px] w-full items-center justify-center rounded-lg text-xs font-semibold text-pine-muted hover:bg-teal-mist hover:text-pine-dark"
              >
                Tetap di Halaman Rincian Ini
              </button>
            )}
          </div>
        ) : (
          <div className="mt-6 space-y-2.5">
            <button
              type="button"
              onClick={() => router.push("/villas")}
              className="flex min-h-[48px] w-full items-center justify-center rounded-xl bg-terracotta-accent px-5 text-sm font-semibold text-white transition-colors hover:bg-terracotta-hover focus-visible:outline-2 focus-visible:outline-terracotta-accent"
            >
              Cari & Pesan Ulang Villa
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[40px] w-full items-center justify-center rounded-lg text-xs font-semibold text-pine-muted hover:bg-teal-mist hover:text-pine-dark"
            >
              Tutup Jendela Ini
            </button>
          </div>
        )}
      </div>
    </div>
  );
}