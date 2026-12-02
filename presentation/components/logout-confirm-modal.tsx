"use client";

import { useEffect, useRef, useState } from "react";
import { signOut } from "next-auth/react";
import { Loader2, LogOut, X } from "lucide-react";

interface LogoutConfirmModalProps {
  isOpen: boolean;
  userName?: string | null;
  userEmail?: string | null;
  onClose: () => void;
}

export function LogoutConfirmModal({
  isOpen,
  userName,
  userEmail,
  onClose,
}: LogoutConfirmModalProps) {
  const [isSigningOut, setIsSigningOut] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const cancelButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const frameId = window.requestAnimationFrame(() => {
      cancelButtonRef.current?.focus();
    });

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        if (!isSigningOut) {
          event.preventDefault();
          onClose();
        }
        return;
      }

      if (event.key === "Tab" && dialogRef.current) {
        const focusableElements = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusableElements.length === 0) return;

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (event.shiftKey && document.activeElement === firstElement) {
          event.preventDefault();
          lastElement.focus();
        } else if (!event.shiftKey && document.activeElement === lastElement) {
          event.preventDefault();
          firstElement.focus();
        }
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.cancelAnimationFrame(frameId);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [isOpen, isSigningOut, onClose]);

  if (!isOpen) return null;

  async function handleConfirmLogout() {
    if (isSigningOut) return;
    setIsSigningOut(true);
    try {
      await signOut({ callbackUrl: "/villas" });
    } catch {
      setIsSigningOut(false);
    }
  }

  const accountLabel = userName || userEmail;

  return (
    <div
      onClick={() => {
        if (!isSigningOut) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-pine-dark/50 p-4"
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="logout-confirm-title"
        aria-describedby="logout-confirm-description"
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-md rounded-2xl border border-border-soft bg-white p-6 shadow-[0_16px_40px_rgba(19,42,46,0.18)]"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose-700">
              <LogOut aria-hidden="true" strokeWidth={1.9} className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="logout-confirm-title"
                className="text-lg font-bold tracking-tight text-pine-dark"
              >
                Keluar dari Akun?
              </h2>
              {accountLabel && (
                <p className="mt-0.5 truncate text-xs font-medium text-pine-muted">
                  Sesi aktif: <span className="text-pine-dark">{accountLabel}</span>
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSigningOut}
            aria-label="Tutup dialog konfirmasi keluar"
            className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-pine-muted transition-colors hover:bg-surface-page hover:text-pine-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>

        <p
          id="logout-confirm-description"
          className="mt-3 text-sm leading-relaxed text-pine-muted"
        >
          Anda akan keluar dari sesi VillaStay saat ini. Untuk mengakses reservasi,
          jadwal survey, pesan, atau dashboard kembali, Anda perlu masuk ulang.
        </p>

        <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <button
            ref={cancelButtonRef}
            type="button"
            onClick={onClose}
            disabled={isSigningOut}
            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-lg border border-border-soft bg-white px-4 text-sm font-semibold text-pine-dark transition-colors hover:bg-surface-page active:bg-teal-mist focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary disabled:cursor-not-allowed disabled:opacity-60"
          >
            Batal
          </button>

          <button
            type="button"
            onClick={handleConfirmLogout}
            disabled={isSigningOut}
            className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-lg bg-rose-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-rose-800 active:bg-rose-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSigningOut ? (
              <>
                <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
                <span>Keluar...</span>
              </>
            ) : (
              <>
                <LogOut aria-hidden="true" className="h-4 w-4" />
                <span>Ya, Keluar</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}