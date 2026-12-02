"use client";

import { useEffect, useState } from "react";
import { CalendarOff, Trash2, X } from "lucide-react";
import { useToast } from "@/presentation/components/toast-provider";
import {
  OwnerVillaItem,
  useAddVillaBlockedDate,
  useDeleteVillaBlockedDate,
  useVillaBlockedDates,
} from "../hooks/use-owner-portal";

interface OwnerBlockedDatesModalProps {
  villa: OwnerVillaItem | null;
  onClose: () => void;
}

function formatDateId(dateInput: string) {
  return new Date(dateInput).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function OwnerBlockedDatesModal({
  villa,
  onClose,
}: OwnerBlockedDatesModalProps) {
  const toast = useToast();
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reason, setReason] = useState("");

  const villaId = villa?.id ?? "";
  const { data: blockedDates = [], isLoading } = useVillaBlockedDates(
    villa?.id ?? null
  );
  const addMutation = useAddVillaBlockedDate(villaId);
  const deleteMutation = useDeleteVillaBlockedDate(villaId);

  useEffect(() => {
    if (!villa) return;
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [villa, onClose]);

  if (!villa) return null;

  async function handleAddBlock(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    try {
      await addMutation.mutateAsync({
        startDate,
        endDate,
        reason: reason.trim() || undefined,
      });
      setStartDate("");
      setEndDate("");
      setReason("");
      toast.success(
        "Tanggal berhasil diblokir",
        "Kalender publik otomatis menutup pemesanan pada rentang tersebut."
      );
    } catch (err) {
      toast.error(
        "Gagal memblokir tanggal",
        err instanceof Error ? err.message : "Terjadi kesalahan."
      );
    }
  }

  async function handleDeleteBlock(blockId: string) {
    try {
      await deleteMutation.mutateAsync(blockId);
      toast.success(
        "Blokir tanggal dibuka",
        "Tanggal kini tersedia kembali untuk dipesan tamu."
      );
    } catch (err) {
      toast.error(
        "Gagal membuka blokir",
        err instanceof Error ? err.message : "Terjadi kesalahan."
      );
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="blocked-dates-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-pine-dark/55 p-4"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-border-soft bg-white p-5 shadow-xl sm:p-6">
        <div className="flex items-start justify-between gap-4 border-b border-border-soft pb-4">
          <div>
            <h2
              id="blocked-dates-modal-title"
              className="text-lg font-bold text-pine-dark"
            >
              Kelola Blokir Tanggal: {villa.name}
            </h2>
            <p className="mt-1 text-xs text-pine-muted">
              Tutup pemesanan pada tanggal perawatan properti atau penggunaan
              pribadi. Tanggal yang sudah memiliki reservasi aktif tidak dapat
              diblokir.
            </p>
          </div>
          <button
            type="button"
            aria-label="Tutup kalender blokir"
            onClick={onClose}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-border-soft bg-white text-pine-muted hover:bg-teal-mist hover:text-pine-dark"
          >
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>

        <form
          onSubmit={handleAddBlock}
          className="mt-5 grid grid-cols-1 gap-3 rounded-xl border border-border-soft bg-surface-page p-4 sm:grid-cols-12 sm:items-end"
        >
          <div className="sm:col-span-4">
            <label
              htmlFor="block-start-date"
              className="mb-1 block text-xs font-semibold text-pine-dark"
            >
              Tanggal Mulai
            </label>
            <input
              id="block-start-date"
              type="date"
              required
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="min-h-[44px] w-full rounded-lg border border-border-soft bg-white px-3 text-xs text-pine-dark focus:border-teal-primary focus:outline-none"
            />
          </div>

          <div className="sm:col-span-4">
            <label
              htmlFor="block-end-date"
              className="mb-1 block text-xs font-semibold text-pine-dark"
            >
              Tanggal Selesai
            </label>
            <input
              id="block-end-date"
              type="date"
              required
              min={startDate || undefined}
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="min-h-[44px] w-full rounded-lg border border-border-soft bg-white px-3 text-xs text-pine-dark focus:border-teal-primary focus:outline-none"
            />
          </div>

          <div className="sm:col-span-4">
            <label
              htmlFor="block-reason"
              className="mb-1 block text-xs font-semibold text-pine-dark"
            >
              Alasan (Opsional)
            </label>
            <input
              id="block-reason"
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Perawatan kolam"
              className="min-h-[44px] w-full rounded-lg border border-border-soft bg-white px-3 text-xs text-pine-dark focus:border-teal-primary focus:outline-none"
            />
          </div>

          <div className="sm:col-span-12">
            <button
              type="submit"
              disabled={addMutation.isPending}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-teal-primary px-4 text-sm font-semibold text-white hover:bg-teal-hover disabled:opacity-60"
            >
              <CalendarOff aria-hidden="true" className="h-4 w-4" />
              <span>
                {addMutation.isPending
                  ? "Menyimpan Blokir..."
                  : "Blokir Rentang Tanggal"}
              </span>
            </button>
          </div>
        </form>

        <div className="mt-5">
          <h3 className="text-sm font-bold text-pine-dark">
            Daftar Tanggal Terblokir
          </h3>

          {isLoading ? (
            <div className="mt-3 space-y-2">
              <div className="h-14 animate-pulse rounded-lg bg-teal-mist" />
              <div className="h-14 animate-pulse rounded-lg bg-teal-mist" />
            </div>
          ) : blockedDates.length === 0 ? (
            <p className="mt-3 rounded-xl border border-border-soft bg-surface-page p-4 text-center text-xs text-pine-muted">
              Belum ada jadwal blokir manual pada villa ini.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-border-soft rounded-xl border border-border-soft">
              {blockedDates.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 p-3.5"
                >
                  <div>
                    <p className="text-sm font-semibold text-pine-dark">
                      {formatDateId(item.startDate)} s.d.{" "}
                      {formatDateId(item.endDate)}
                    </p>
                    <p className="text-xs text-pine-muted">
                      {item.reason || "Diblokir oleh pemilik"}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={deleteMutation.isPending}
                    onClick={() => handleDeleteBlock(item.id)}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-60"
                  >
                    <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                    <span>Buka Blokir</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}