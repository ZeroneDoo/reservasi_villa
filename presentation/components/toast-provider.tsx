"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

export type ToastVariant = "success" | "error" | "info";

export interface ToastItem {
  id: string;
  variant: ToastVariant;
  title: string;
  description?: string;
}

interface ToastContextValue {
  showToast: (params: {
    variant: ToastVariant;
    title: string;
    description?: string;
    durationMs?: number;
  }) => void;
  success: (title: string, description?: string) => void;
  error: (title: string, description?: string) => void;
  info: (title: string, description?: string) => void;
  dismissToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timersRef = useRef(new Map());

  const dismissToast = useCallback((id: string) => {
    const existingTimer = timersRef.current.get(id);
    if (existingTimer) {
      clearTimeout(existingTimer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    ({
      variant,
      title,
      description,
      durationMs = 4500,
    }: {
      variant: ToastVariant;
      title: string;
      description?: string;
      durationMs?: number;
    }) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      setToasts((prev) => [...prev.slice(-3), { id, variant, title, description }]);

      const timer = setTimeout(() => {
        dismissToast(id);
      }, durationMs);
      timersRef.current.set(id, timer);
    },
    [dismissToast]
  );

  const value = useMemo<ToastContextValue>(
    () => ({
      showToast,
      success: (title, description) =>
        showToast({ variant: "success", title, description }),
      error: (title, description) =>
        showToast({ variant: "error", title, description, durationMs: 6000 }),
      info: (title, description) =>
        showToast({ variant: "info", title, description }),
      dismissToast,
    }),
    [showToast, dismissToast]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}

      {/* Viewport Toast di Kanan Atas */}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed right-4 top-20 z-50 flex w-full max-w-sm flex-col gap-2.5 sm:right-6"
      >
        {toasts.map((toast) => {
          const isSuccess = toast.variant === "success";
          const isError = toast.variant === "error";

          const containerStyle = isSuccess
            ? "border-teal-primary/35 bg-white text-pine-dark"
            : isError
            ? "border-red-300 bg-white text-pine-dark"
            : "border-border-soft bg-white text-pine-dark";

          const badgeStyle = isSuccess
            ? "bg-teal-tint text-teal-primary"
            : isError
            ? "bg-red-50 text-red-700"
            : "bg-teal-mist text-teal-hover";

          return (
            <div
              key={toast.id}
              role={isError ? "alert" : "status"}
              className={`pointer-events-auto flex items-start gap-3 rounded-xl border p-3.5 shadow-[0_10px_28px_rgba(19,42,46,0.14)] transition-all motion-reduce:transition-none ${containerStyle}`}
            >
              <span
                className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${badgeStyle}`}
              >
                {isSuccess ? (
                  <CheckCircle2 aria-hidden="true" className="h-4 w-4" />
                ) : isError ? (
                  <AlertCircle aria-hidden="true" className="h-4 w-4" />
                ) : (
                  <Info aria-hidden="true" className="h-4 w-4" />
                )}
              </span>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold leading-snug text-pine-dark">
                  {toast.title}
                </p>
                {toast.description && (
                  <p className="mt-1 text-xs leading-relaxed text-pine-muted">
                    {toast.description}
                  </p>
                )}
              </div>

              <button
                type="button"
                aria-label="Tutup notifikasi"
                onClick={() => dismissToast(toast.id)}
                className="inline-flex min-h-[36px] min-w-[36px] shrink-0 items-center justify-center rounded-lg text-pine-muted transition-colors hover:bg-teal-mist hover:text-pine-dark focus-visible:outline-2 focus-visible:outline-teal-primary"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast harus digunakan di dalam ToastProvider.");
  }
  return ctx;
}