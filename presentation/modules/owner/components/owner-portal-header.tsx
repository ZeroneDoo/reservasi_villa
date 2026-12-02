"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  CalendarCheck,
  CalendarRange,
  LayoutDashboard,
  ShieldCheck,
} from "lucide-react";
import { GeometricCornerAccent } from "@/presentation/components/geometric-corner-accent";

const OWNER_TABS = [
  {
    label: "Ringkasan",
    href: "/owner",
    Icon: LayoutDashboard,
    exact: true,
  },
  {
    label: "Villa Saya",
    href: "/owner/villas",
    Icon: Building2,
    exact: false,
  },
  {
    label: "Jadwal Survey",
    href: "/owner/surveys",
    Icon: CalendarCheck,
    exact: false,
  },
  {
    label: "Reservasi Masuk",
    href: "/owner/reservations",
    Icon: CalendarRange,
    exact: false,
  },
  {
    label: "Verifikasi Owner",
    href: "/owner/verification",
    Icon: ShieldCheck,
    exact: false,
  },
];

export function OwnerPortalHeader() {
  const pathname = usePathname();

  return (
    <section className="relative overflow-hidden border-b border-border-soft bg-white">
      <GeometricCornerAccent variant="hero" />
      <div className="app-container relative py-7 sm:py-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold tracking-wider text-teal-primary uppercase">
            Portal Pengelola Properti
          </p>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-pine-dark sm:text-3xl">
            Kelola Villa, Survey Lokasi, dan Reservasi Tamu
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-pine-muted">
            Pantau status verifikasi properti, atur kalender ketersediaan, dan
            tanggapi permintaan survey serta reservasi langsung dari penyewa.
          </p>
        </div>

        <nav
          aria-label="Navigasi Portal Owner"
          className="mt-6 flex flex-wrap gap-2"
        >
          {OWNER_TABS.map(({ label, href, Icon, exact }) => {
            const isActive = exact
              ? pathname === href
              : pathname === href || pathname.startsWith(`${href}/`);

            return (
              <Link
                key={href}
                href={href}
                aria-current={isActive ? "page" : undefined}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg border px-4 py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary ${
                  isActive
                    ? "border-teal-primary bg-teal-primary font-semibold text-white"
                    : "border-border-soft bg-white font-medium text-pine-dark hover:bg-teal-mist hover:text-teal-primary"
                }`}
              >
                <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </section>
  );
}