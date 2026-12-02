"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { getSession, signIn } from "next-auth/react";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  LogIn,
  Mail,
  UserPlus,
} from "lucide-react";

function getDefaultRedirectByRole(role?: string): string {
  if (role === "ADMIN") return "/admin";
  if (role === "OWNER") return "/owner";
  return "/villas";
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawCallbackUrl = searchParams.get("callbackUrl");
  // const callbackUrl = searchParams.get("callbackUrl") || "/villas";
  const isJustRegistered = searchParams.get("registered") === "1";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const result = await signIn("credentials", {
        email: email.trim(),
        password,
        redirect: false,
      });

      if (!result || result.error) {
        setErrorMessage(result?.error ?? "Email atau password tidak sesuai.");
        setIsLoading(false);
        return;
      }

      const session = await getSession();
      const role = session?.user?.role;
      const roleHome = getDefaultRedirectByRole(role);

      const isSafeCallback =
        rawCallbackUrl &&
        rawCallbackUrl.startsWith("/") &&
        !rawCallbackUrl.startsWith("//") &&
        rawCallbackUrl !== "/login" &&
        rawCallbackUrl !== "/register";

      let destination = roleHome;
      if (isSafeCallback) {
        if (role === "ADMIN" && !rawCallbackUrl.startsWith("/admin")) {
          destination = "/admin";
        } else if (role === "OWNER" && rawCallbackUrl.startsWith("/admin")) {
          destination = "/owner";
        } else {
          destination = rawCallbackUrl;
        }
      }

      router.push(destination);
      router.refresh();
    } catch {
      setErrorMessage("Terjadi gangguan jaringan saat mencoba masuk ke akun.");
      setIsLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md rounded-2xl border border-white/90 bg-white p-6 shadow-[0_12px_36px_rgba(19,42,46,0.08)] ring-1 ring-border-soft/80 sm:p-8">
      <div className="text-center">
        <h1 className="text-xl font-bold tracking-tight text-pine-dark sm:text-2xl">
          Masuk ke Akun
        </h1>
        <p className="mt-1.5 text-xs leading-relaxed text-pine-muted sm:text-sm">
          Kelola reservasi villa, jadwal survey, dan negosiasi harga dalam satu tempat.
        </p>
      </div>

      {isJustRegistered && !errorMessage && (
        <div
          role="status"
          className="mt-5 flex items-start gap-2.5 rounded-xl border border-teal-primary/40 bg-teal-tint p-3.5 text-xs leading-relaxed text-pine-dark"
        >
          <CheckCircle2
            aria-hidden="true"
            className="mt-0.5 h-4 w-4 shrink-0 text-teal-primary"
          />
          <span>
            Registrasi akun berhasil. Silakan masuk menggunakan email dan password Anda.
          </span>
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs leading-relaxed font-medium text-red-800"
        >
          <AlertCircle
            aria-hidden="true"
            className="mt-0.5 h-4 w-4 shrink-0 text-red-700"
          />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="login-email"
            className="mb-1.5 block text-xs font-semibold text-pine-dark"
          >
            Alamat Email
          </label>
          <div className="relative flex items-center">
            <Mail
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 h-4 w-4 text-pine-muted"
            />
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              className="min-h-[46px] w-full rounded-xl border border-border-soft bg-surface-page pr-3.5 pl-10 text-sm text-pine-dark placeholder:text-pine-muted transition-all focus:border-teal-primary focus:bg-white focus:ring-4 focus:ring-teal-tint/70 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="mb-1.5 block text-xs font-semibold text-pine-dark"
          >
            Password
          </label>
          <div className="relative flex items-center">
            <Lock
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 h-4 w-4 text-pine-muted"
            />
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan password Anda"
              className="min-h-[46px] w-full rounded-xl border border-border-soft bg-surface-page pr-12 pl-10 text-sm text-pine-dark placeholder:text-pine-muted transition-all focus:border-teal-primary focus:bg-white focus:ring-4 focus:ring-teal-tint/70 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-pressed={showPassword}
              aria-label={
                showPassword ? "Sembunyikan password" : "Tampilkan password"
              }
              className="absolute right-0 flex h-[46px] w-11 items-center justify-center rounded-r-xl text-pine-muted transition-colors hover:text-teal-primary focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-teal-primary"
            >
              {showPassword ? (
                <EyeOff aria-hidden="true" className="h-4 w-4" />
              ) : (
                <Eye aria-hidden="true" className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="mt-2 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-teal-primary px-4 py-2.5 text-sm font-bold text-white shadow-[0_4px_14px_rgba(15,118,110,0.24)] transition-all hover:bg-teal-hover disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
        >
          <LogIn aria-hidden="true" className="h-4 w-4 shrink-0" />
          <span>{isLoading ? "Memverifikasi Akun..." : "Masuk"}</span>
        </button>
      </form>

      {/* Pemisah Horizontal ala Referensi */}
      <div className="my-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-border-soft" />
        <span className="text-xs font-medium text-pine-muted">Atau</span>
        <div className="h-px flex-1 bg-border-soft" />
      </div>

      {/* Tombol Sekunder Berbingkai Bersih */}
      <div className="space-y-2.5">
        <Link
          href="/register"
          className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-border-soft bg-white px-4 text-sm font-semibold text-pine-dark transition-colors hover:border-teal-primary/50 hover:bg-teal-mist/70 hover:text-teal-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
        >
          <UserPlus aria-hidden="true" className="h-4 w-4 shrink-0 text-teal-primary" />
          <span>Buat Akun Baru</span>
        </Link>

        <Link
          href="/villas"
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-semibold text-pine-muted transition-colors hover:bg-surface-page hover:text-teal-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
        >
          <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
          <span>Jelajahi Katalog Villa</span>
        </Link>
      </div>

      <p className="mt-5 border-t border-border-soft/70 pt-4 text-center text-[11px] leading-relaxed text-pine-muted">
        Dengan melanjutkan, Anda menyetujui ketentuan reservasi dan verifikasi properti di VillaStay.
      </p>
    </div>
  );
}