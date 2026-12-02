import { Metadata } from "next";
import Link from "next/link";
import { Home } from "lucide-react";
import { RegisterForm } from "@/presentation/modules/auth/components/register-form";

export const metadata: Metadata = {
  title: "Buat Akun Baru | VillaStay",
  description:
    "Buat akun baru di VillaStay untuk memesan villa terverifikasi langsung dari pemilik properti.",
};

export default function RegisterPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-surface-page [background-image:radial-gradient(circle_at_12%_15%,rgba(15,118,110,0.14),transparent_46%),radial-gradient(circle_at_88%_85%,rgba(184,74,39,0.10),transparent_46%)] px-4 py-10 sm:py-14">
      {/* Header Brand Terpusat di Atas Kartu */}
      <div className="mb-6 flex flex-col items-center text-center">
        <Link
          href="/villas"
          className="inline-flex min-h-[44px] items-center gap-2.5 rounded-full px-3 py-1 transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-primary"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-primary text-white shadow-[0_4px_12px_rgba(15,118,110,0.25)]">
            <Home aria-hidden="true" strokeWidth={2.2} className="h-5 w-5" />
          </span>
          <span className="flex items-center gap-1 text-2xl font-extrabold tracking-tight text-teal-primary">
            <span>VillaStay</span>
            <span
              aria-hidden="true"
              className="inline-block h-2.5 w-2.5 rounded-full bg-terracotta-accent"
            />
          </span>
        </Link>
        <p className="mt-1 text-xs font-medium text-pine-muted">
          Reservasi villa terverifikasi langsung dari pemilik
        </p>
      </div>

      <RegisterForm />
    </main>
  );
}