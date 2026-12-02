"use client";

import { useEffect, useState } from "react";
import { Building2, Check, QrCode } from "lucide-react";
import Image from "next/image";

export type PaymentMethodId =
  | "VA_BCA"
  | "VA_BNI"
  | "VA_BRI"
  | "VA_PERMATA"
  | "MANDIRI_BILL"
  | "QRIS";

export interface PaymentMethodItem {
  id: PaymentMethodId;
  section: "VA" | "QRIS";
  label: string;
  shortTag: string;
  description: string;
  imageSrc: string;
}

export interface PaymentMethodSection {
  key: "VA" | "QRIS";
  title: string;
  subtitle: string;
  methods: PaymentMethodItem[];
}

export const PAYMENT_METHOD_SECTIONS: PaymentMethodSection[] = [
  {
    key: "VA",
    title: "1. Transfer Virtual Account (VA)",
    subtitle: "Nomor rekening virtual unik dibuat otomatis dengan verifikasi instan",
    methods: [
      {
        id: "VA_BCA",
        section: "VA",
        label: "BCA Virtual Account",
        shortTag: "VA BCA",
        description: "Bayar melalui myBCA, BCA mobile, KlikBCA, atau ATM BCA",
        imageSrc: "/assets/img/method_payments/bca.png",
      },
      {
        id: "VA_BNI",
        section: "VA",
        label: "BNI Virtual Account",
        shortTag: "VA BNI",
        description: "Bayar melalui wondr by BNI, BNI Mobile Banking, atau ATM BNI",
        imageSrc: "/assets/img/method_payments/bni.png",
      },
      {
        id: "VA_BRI",
        section: "VA",
        label: "BRI Virtual Account (BRIVA)",
        shortTag: "BRIVA",
        description: "Bayar melalui BRImo, Internet Banking BRI, atau ATM BRI",
        imageSrc: "/assets/img/method_payments/bri.png",
      },
      {
        id: "VA_PERMATA",
        section: "VA",
        label: "Permata Virtual Account",
        shortTag: "PERMATA",
        description: "Mendukung PermataMobile X serta jaringan ATM Bersama/Prima",
        imageSrc: "/assets/img/method_payments/permata.png",
      },
      {
        id: "MANDIRI_BILL",
        section: "VA",
        label: "Mandiri Bill Payment",
        shortTag: "MANDIRI",
        description: "Bayar via Livin' by Mandiri menggunakan Kode Perusahaan & Kode Bayar",
        imageSrc: "/assets/img/method_payments/mandiri.png",
      },
    ],
  },
  {
    key: "QRIS",
    title: "2. Pembayaran Instan (QRIS)",
    subtitle: "Pindai satu kode QR dari berbagai aplikasi dompet digital & m-banking",
    methods: [
      {
        id: "QRIS",
        section: "QRIS",
        label: "QRIS (GoPay, OVO, DANA, ShopeePay, Mobile Banking)",
        shortTag: "QRIS",
        description: "Kode QR ditampilkan langsung di layar dan terkonfirmasi otomatis",
        imageSrc: "/assets/img/method_payments/qris.png",
      },
    ],
  },
];

export const ALL_PAYMENT_METHODS: PaymentMethodItem[] = PAYMENT_METHOD_SECTIONS.flatMap(
  (section) => section.methods
);

export function getPaymentMethodMeta(methodCode?: string | null): PaymentMethodItem {
  if (!methodCode) return ALL_PAYMENT_METHODS[0];
  const normalized = methodCode.toUpperCase();
  const exact = ALL_PAYMENT_METHODS.find(
    (item) => item.id === normalized || item.shortTag === normalized
  );
  if (exact) return exact;

  if (normalized.includes("BCA")) return ALL_PAYMENT_METHODS[0];
  if (normalized.includes("BNI")) return ALL_PAYMENT_METHODS[1];
  if (normalized.includes("BRI")) return ALL_PAYMENT_METHODS[2];
  if (normalized.includes("PERMATA")) return ALL_PAYMENT_METHODS[3];
  if (normalized.includes("MANDIRI")) return ALL_PAYMENT_METHODS[4];
  if (normalized.includes("QRIS")) return ALL_PAYMENT_METHODS[5];

  return {
    id: "VA_BCA",
    section: "VA",
    label: methodCode,
    shortTag: methodCode,
    description: "Pembayaran terverifikasi Midtrans",
    imageSrc: "/assets/img/method_payments/bca.png",
  };
}

export function PaymentMethodLogo({
  methodId,
  className = "h-10 w-16",
}: {
  methodId: string;
  className?: string;
}) {
  const meta = getPaymentMethodMeta(methodId);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [meta.imageSrc]);

  return (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border-soft bg-white p-1.5 shadow-xs ${className}`}
    >
      {!imgError ? (
        <Image
          src={meta.imageSrc}
          alt={`Logo ${meta.label}`}
          width={64}
          height={40}
          onError={() => setImgError(true)}
          className="h-full w-full object-contain"
        />
      ) : (
        <span className="font-mono text-[11px] font-bold tracking-tight text-pine-dark">
          {meta.shortTag}
        </span>
      )}
    </div>
  );
}

interface PaymentMethodSelectorProps {
  selectedMethod: string;
  onSelectMethod: (methodId: PaymentMethodId) => void;
  activeMethodId?: string;
  compact?: boolean;
}

export function PaymentMethodSelector({
  selectedMethod,
  onSelectMethod,
  activeMethodId,
  compact = false,
}: PaymentMethodSelectorProps) {
  return (
    <div className={compact ? "space-y-4" : "space-y-6"}>
      {PAYMENT_METHOD_SECTIONS.map((section) => {
        const SectionIcon = section.key === "VA" ? Building2 : QrCode;

        return (
          <div
            key={section.key}
            className="rounded-xl border border-border-soft bg-teal-mist/25 p-4"
          >
            <div className="mb-3 flex items-start gap-2.5 border-b border-border-soft pb-2.5">
              <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-teal-tint text-teal-primary">
                <SectionIcon aria-hidden="true" className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-pine-dark">{section.title}</h3>
                <p className="text-xs text-pine-muted">{section.subtitle}</p>
              </div>
            </div>

            <div
              className={
                compact
                  ? "grid grid-cols-1 gap-2 sm:grid-cols-2"
                  : "space-y-2.5"
              }
            >
              {section.methods.map((method) => {
                const isSelected = selectedMethod === method.id;
                const isCurrentActive = activeMethodId === method.id;

                return (
                  <button
                    key={method.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => onSelectMethod(method.id)}
                    className={`flex min-h-[56px] w-full cursor-pointer items-center gap-3.5 rounded-xl border px-3.5 py-3 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary ${
                      isSelected
                        ? "border-teal-primary bg-white ring-2 ring-teal-primary/20 shadow-xs"
                        : "border-border-soft bg-white hover:border-teal-primary/40 hover:bg-teal-mist/40"
                    }`}
                  >
                    <PaymentMethodLogo
                      methodId={method.id}
                      className={compact ? "h-9 w-14" : "h-10 w-16"}
                    />

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-pine-dark">
                          {method.label}
                        </span>
                        {isCurrentActive && (
                          <span className="rounded-full bg-teal-tint px-2 py-0.5 font-mono text-[11px] font-semibold text-teal-hover">
                            Aktif
                          </span>
                        )}
                      </div>
                      {!compact && (
                        <p className="mt-0.5 text-xs text-pine-muted">
                          {method.description}
                        </p>
                      )}
                    </div>

                    <div
                      aria-hidden="true"
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                        isSelected
                          ? "border-teal-primary bg-teal-primary text-white"
                          : "border-pine-muted/40 bg-white"
                      }`}
                    >
                      {isSelected && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}