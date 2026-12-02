"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { Home } from "lucide-react";
import { GeometricCornerAccent } from "./geometric-corner-accent";

export function Footer() {
  const { status } = useSession();
  const isAuthenticated = status === "authenticated";

  return (
    <footer className="relative mt-16 overflow-hidden border-t border-border-soft bg-white text-pine-dark">
      {/* Motif sudut lengkung dan bidang diagonal di sisi kanan footer */}
      <GeometricCornerAccent variant="footer" />

      <div className="app-container relative z-10 py-10">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
          {/* Identitas Brand */}
          <div className="max-w-md space-y-2.5">
            <Link
              href="/villas"
              className="inline-flex items-center gap-2 text-lg font-bold tracking-tight text-teal-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
            >
              <Home aria-hidden="true" strokeWidth={2.2} className="h-5 w-5" />
              <span>VillaStay</span>
            </Link>
            <p className="text-xs leading-relaxed text-pine-muted">
              Platform reservasi villa terverifikasi dengan penjadwalan survey lokasi dan negosiasi harga langsung bersama pemilik properti.
            </p>
          </div>

          {/* Tautan Navigasi Terstruktur */}
          <div className="flex flex-wrap gap-10 text-xs sm:gap-14">
            <div className="space-y-2.5">
              <h2 className="font-bold text-pine-dark">Area Populer</h2>
              <ul className="space-y-2 text-pine-muted">
                <li>
                  <Link
                    href="/villas"
                    className="transition-colors hover:text-teal-primary focus-visible:outline-2 focus-visible:outline-teal-primary"
                  >
                    Semua Villa
                  </Link>
                </li>
                <li>
                  <Link
                    href="/villas?query=Dago"
                    className="transition-colors hover:text-teal-primary focus-visible:outline-2 focus-visible:outline-teal-primary"
                  >
                    Dago, Bandung
                  </Link>
                </li>
                <li>
                  <Link
                    href="/villas?query=Lembang"
                    className="transition-colors hover:text-teal-primary focus-visible:outline-2 focus-visible:outline-teal-primary"
                  >
                    Lembang, Bandung Barat
                  </Link>
                </li>
                <li>
                  <Link
                    href="/villas?query=Ciumbuleuit"
                    className="transition-colors hover:text-teal-primary focus-visible:outline-2 focus-visible:outline-teal-primary"
                  >
                    Ciumbuleuit, Bandung
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <h2 className="font-bold text-pine-dark">
                {isAuthenticated ? "Aktivitas Saya" : "Akses Pengguna"}
              </h2>
              <ul className="space-y-2 text-pine-muted">
                {isAuthenticated ? (
                  <>
                    <li>
                      <Link
                        href="/reservations"
                        className="transition-colors hover:text-teal-primary focus-visible:outline-2 focus-visible:outline-teal-primary"
                      >
                        Reservasi Villa Saya
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/surveys"
                        className="transition-colors hover:text-teal-primary focus-visible:outline-2 focus-visible:outline-teal-primary"
                      >
                        Jadwal Survey Lokasi
                      </Link>
                    </li>
                  </>
                ) : (
                  <>
                    <li>
                      <Link
                        href="/login"
                        className="transition-colors hover:text-teal-primary focus-visible:outline-2 focus-visible:outline-teal-primary"
                      >
                        Masuk ke Akun
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/register"
                        className="transition-colors hover:text-teal-primary focus-visible:outline-2 focus-visible:outline-teal-primary"
                      >
                        Registrasi Customer
                      </Link>
                    </li>
                  </>
                )}
              </ul>
            </div>
          </div>
        </div>

        {/* Baris Bawah Footer */}
        <div className="mt-8 flex flex-col justify-between gap-2 border-t border-border-soft pt-5 text-xs text-pine-muted sm:flex-row">
          <p>VillaStay &middot; Sistem Reservasi &amp; Survey Villa Terintegrasi</p>
          <p>Tarif ditampilkan dalam Rupiah (IDR)</p>
        </div>
      </div>
    </footer>
  );
}