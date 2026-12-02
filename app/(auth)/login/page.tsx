import { Suspense } from "react";
import { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/presentation/modules/auth/components/login-form";
import Image from "next/image";

export const metadata: Metadata = {
  title: "Masuk ke Akun | VillaStay",
  description:
    "Masuk ke akun VillaStay untuk melakukan reservasi, pengajuan survey, dan negosiasi villa terverifikasi.",
};

function LoginFormSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="w-full max-w-md space-y-4 rounded-2xl border border-border-soft bg-white p-6 shadow-[0_12px_36px_rgba(19,42,46,0.08)] sm:p-8"
    >
      <span className="sr-only">Memuat formulir masuk...</span>
      <div className="mx-auto h-7 w-44 animate-pulse rounded-lg bg-teal-mist" />
      <div className="mx-auto h-4 w-64 animate-pulse rounded-lg bg-teal-mist" />
      <div className="mt-6 space-y-4">
        <div className="h-12 w-full animate-pulse rounded-xl bg-teal-mist" />
        <div className="h-12 w-full animate-pulse rounded-xl bg-teal-mist" />
        <div className="h-12 w-full animate-pulse rounded-xl bg-teal-mist" />
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-surface-page [background-image:radial-gradient(circle_at_12%_15%,rgba(15,118,110,0.14),transparent_46%),radial-gradient(circle_at_88%_85%,rgba(184,74,39,0.10),transparent_46%)] px-4 py-10 sm:py-14">
      {/* Header Brand Terpusat di Atas Kartu */}
      <div className="mb-6 flex flex-col items-center text-center">
        <Link
          href="/villas"
          className="inline-flex min-h-[44px] items-center gap-2.5 rounded-full px-3 py-1 transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-primary"
        >
          <Image
            src={"/assets/img/logo.png"}
            alt=""
            height={170}
            width={170}
          />
        </Link>
        <p className="mt-1 text-xs font-medium text-pine-muted">
          Reservasi villa terverifikasi langsung dari pemilik
        </p>
      </div>

      <Suspense fallback={<LoginFormSkeleton />}>
        <LoginForm />
      </Suspense>
    </main>
  );
}