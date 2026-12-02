"use client";

import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Tag,
  XCircle,
} from "lucide-react";
import { PriceOfferEntity, PriceOfferStatus } from "@/data/models/chat.model";

interface PriceOfferBubbleProps {
  offer: PriceOfferEntity;
  standardPrice: number;
  villaSlug: string;
  isCustomer: boolean;
  isResponding: boolean;
  onRespond: (offerId: string, decision: "ACCEPTED" | "REJECTED") => void;
}

function formatRupiah(amount: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatExpiry(dateInput: string | Date) {
  return new Date(dateInput).toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getOfferStatusMeta(status: PriceOfferStatus, isExpiredByClock: boolean) {
  const effectiveStatus: PriceOfferStatus =
    status === "PENDING" && isExpiredByClock ? "EXPIRED" : status;

  switch (effectiveStatus) {
    case "PENDING":
      return {
        effectiveStatus,
        label: "Menunggu Respons",
        badgeClass: "bg-amber-100 text-amber-900 border-amber-300",
        Icon: Clock,
      };
    case "ACCEPTED":
      return {
        effectiveStatus,
        label: "Penawaran Disetujui",
        badgeClass: "bg-teal-primary text-white border-teal-primary",
        Icon: CheckCircle2,
      };
    case "REJECTED":
      return {
        effectiveStatus,
        label: "Ditolak Customer",
        badgeClass: "bg-red-100 text-red-800 border-red-300",
        Icon: XCircle,
      };
    case "EXPIRED":
      return {
        effectiveStatus,
        label: "Kedaluwarsa",
        badgeClass: "bg-red-100 text-red-800 border-red-300",
        Icon: Clock,
      };
    default:
      return {
        effectiveStatus,
        label: "Diganti Penawaran Baru",
        badgeClass: "bg-slate-100 text-slate-700 border-slate-300",
        Icon: XCircle,
      };
  }
}

export function PriceOfferBubble({
  offer,
  standardPrice,
  villaSlug,
  isCustomer,
  isResponding,
  onRespond,
}: PriceOfferBubbleProps) {
  const isExpiredByClock = new Date() > new Date(offer.expiresAt);
  const meta = getOfferStatusMeta(offer.status, isExpiredByClock);
  const StatusIcon = meta.Icon;
  const savings = standardPrice > offer.offeredPrice ? standardPrice - offer.offeredPrice : 0;

  return (
    <div className="w-full max-w-md rounded-xl border-2 border-teal-primary/35 bg-white p-4 shadow-[0_2px_6px_rgba(19,42,46,0.06)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-soft pb-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-teal-hover uppercase">
          <Tag aria-hidden="true" className="h-3.5 w-3.5 text-teal-primary" />
          <span>Penawaran Harga Khusus</span>
        </span>
        <span
          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}
        >
          <StatusIcon aria-hidden="true" className="h-3 w-3" />
          <span>{meta.label}</span>
        </span>
      </div>

      <div className="mt-3">
        {standardPrice > 0 && (
          <p className="text-xs text-pine-muted">
            Tarif reguler:{" "}
            <span className="line-through">{formatRupiah(standardPrice)} / malam</span>
          </p>
        )}
        <p className="mt-0.5 text-xl font-bold text-pine-dark">
          {formatRupiah(offer.offeredPrice)}
          <span className="text-xs font-normal text-pine-muted"> / malam</span>
        </p>
        {savings > 0 && (
          <p className="mt-1 text-xs font-semibold text-teal-hover">
            Hemat {formatRupiah(savings)} per malam
          </p>
        )}
      </div>

      {offer.notes && (
        <p className="mt-2.5 rounded-lg bg-teal-mist/70 px-3 py-2 text-xs text-pine-dark">
          {offer.notes}
        </p>
      )}

      <p className="mt-3 text-xs text-pine-muted">
        Berlaku hingga: <strong className="text-pine-dark">{formatExpiry(offer.expiresAt)}</strong>
      </p>

      {isCustomer && meta.effectiveStatus === "PENDING" && (
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            disabled={isResponding}
            onClick={() => onRespond(offer.id, "ACCEPTED")}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-teal-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-teal-hover disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
          >
            <CheckCircle2 aria-hidden="true" className="h-4 w-4" />
            <span>Terima Penawaran</span>
          </button>
          <button
            type="button"
            disabled={isResponding}
            onClick={() => onRespond(offer.id, "REJECTED")}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-border-soft bg-white px-4 text-sm font-semibold text-pine-dark transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-800 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
          >
            <span>Tolak</span>
          </button>
        </div>
      )}

      {isCustomer && meta.effectiveStatus === "ACCEPTED" && (
        <div className="mt-4">
          <Link
            href={`/reservations/checkout?villaSlug=${encodeURIComponent(
              villaSlug
            )}&offerId=${encodeURIComponent(offer.id)}`}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-terracotta-accent px-4 text-sm font-semibold text-white transition-colors hover:bg-terracotta-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
          >
            <span>Gunakan Harga Nego &amp; Pilih Tanggal</span>
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
      )}
    </div>
  );
}