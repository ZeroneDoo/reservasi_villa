"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  Info,
  Lock,
  LogIn,
  Mail,
  Phone,
  ShieldCheck,
  User,
  UserPlus,
  Users,
} from "lucide-react";
import { Gender } from "@/data/models/auth.model";
import { ApiClientError } from "@/lib/api/api-client";
import { useRegister } from "../hooks/use-register";

export function RegisterForm() {
  const router = useRouter();
  const registerMutation = useRegister();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [gender, setGender] = useState<Gender | "">("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [clientError, setClientError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setClientError(null);
    setFieldErrors({});

    if (password !== confirmPassword) {
      setFieldErrors({
        confirmPassword: ["Konfirmasi password tidak cocok dengan password."],
      });
      return;
    }

    try {
      await registerMutation.mutateAsync({
        fullName,
        email,
        phoneNumber: phoneNumber.trim() || undefined,
        gender: gender || undefined,
        password,
        confirmPassword,
      });

      const loginResult = await signIn("credentials", {
        email: email.trim(),
        password,
        redirect: false,
      });

      if (loginResult && !loginResult.error) {
        router.push("/villas");
        router.refresh();
      } else {
        router.push("/login?registered=1");
      }
    } catch (err) {
      if (err instanceof ApiClientError) {
        setClientError(err.message);
        if (err.fieldErrors) {
          setFieldErrors(err.fieldErrors);
        }
      } else {
        setClientError(
          "Gagal mendaftarkan akun. Silakan coba beberapa saat lagi."
        );
      }
    }
  }

  return (
    <div className="w-full max-w-lg rounded-2xl border border-white/90 bg-white p-6 shadow-[0_12px_36px_rgba(19,42,46,0.08)] ring-1 ring-border-soft/80 sm:p-8">
      <div className="text-center">
        <h1 className="text-xl font-bold tracking-tight text-pine-dark sm:text-2xl">
          Buat Akun Baru
        </h1>
        <p className="mt-1.5 text-xs leading-relaxed text-pine-muted sm:text-sm">
          Daftar untuk memesan villa terverifikasi dan mengajukan jadwal kunjungan langsung.
        </p>
      </div>

      <div className="mt-5 flex items-start gap-2.5 rounded-xl bg-teal-mist p-3.5 text-xs leading-relaxed text-pine-muted">
        <Info
          aria-hidden="true"
          className="mt-0.5 h-4 w-4 shrink-0 text-teal-primary"
        />
        <span>
          Akun baru terdaftar sebagai penyewa (Customer). Pemilik properti dapat mengajukan verifikasi Owner setelah akun dibuat.
        </span>
      </div>

      {clientError && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs leading-relaxed font-medium text-red-800"
        >
          <AlertCircle
            aria-hidden="true"
            className="mt-0.5 h-4 w-4 shrink-0 text-red-700"
          />
          <span>{clientError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="reg-fullname"
            className="mb-1.5 block text-xs font-semibold text-pine-dark"
          >
            Nama Lengkap
          </label>
          <div className="relative flex items-center">
            <User
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 h-4 w-4 text-pine-muted"
            />
            <input
              id="reg-fullname"
              type="text"
              autoComplete="name"
              required
              minLength={3}
              aria-invalid={Boolean(fieldErrors.fullName?.[0])}
              aria-describedby={
                fieldErrors.fullName?.[0] ? "reg-fullname-error" : undefined
              }
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Nama lengkap sesuai identitas"
              className="min-h-[46px] w-full rounded-xl border border-border-soft bg-surface-page pr-3.5 pl-10 text-sm text-pine-dark placeholder:text-pine-muted transition-all focus:border-teal-primary focus:bg-white focus:ring-4 focus:ring-teal-tint/70 focus:outline-none"
            />
          </div>
          {fieldErrors.fullName?.[0] && (
            <p id="reg-fullname-error" className="mt-1 text-xs text-red-700">
              {fieldErrors.fullName[0]}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="reg-email"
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
              id="reg-email"
              type="email"
              autoComplete="email"
              required
              aria-invalid={Boolean(fieldErrors.email?.[0])}
              aria-describedby={
                fieldErrors.email?.[0] ? "reg-email-error" : undefined
              }
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              className="min-h-[46px] w-full rounded-xl border border-border-soft bg-surface-page pr-3.5 pl-10 text-sm text-pine-dark placeholder:text-pine-muted transition-all focus:border-teal-primary focus:bg-white focus:ring-4 focus:ring-teal-tint/70 focus:outline-none"
            />
          </div>
          {fieldErrors.email?.[0] && (
            <p id="reg-email-error" className="mt-1 text-xs text-red-700">
              {fieldErrors.email[0]}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="reg-phone"
              className="mb-1.5 block text-xs font-semibold text-pine-dark"
            >
              Nomor HP (Opsional)
            </label>
            <div className="relative flex items-center">
              <Phone
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 h-4 w-4 text-pine-muted"
              />
              <input
                id="reg-phone"
                type="tel"
                autoComplete="tel"
                aria-invalid={Boolean(fieldErrors.phoneNumber?.[0])}
                aria-describedby={
                  fieldErrors.phoneNumber?.[0] ? "reg-phone-error" : undefined
                }
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="081234567890"
                className="min-h-[46px] w-full rounded-xl border border-border-soft bg-surface-page pr-3.5 pl-10 text-sm text-pine-dark placeholder:text-pine-muted transition-all focus:border-teal-primary focus:bg-white focus:ring-4 focus:ring-teal-tint/70 focus:outline-none"
              />
            </div>
            {fieldErrors.phoneNumber?.[0] && (
              <p id="reg-phone-error" className="mt-1 text-xs text-red-700">
                {fieldErrors.phoneNumber[0]}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="reg-gender"
              className="mb-1.5 block text-xs font-semibold text-pine-dark"
            >
              Jenis Kelamin (Opsional)
            </label>
            <div className="relative flex items-center">
              <Users
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 h-4 w-4 text-pine-muted"
              />
              <select
                id="reg-gender"
                value={gender}
                onChange={(e) => setGender(e.target.value as Gender | "")}
                className="min-h-[46px] w-full rounded-xl border border-border-soft bg-surface-page pr-3.5 pl-10 text-sm text-pine-dark transition-all focus:border-teal-primary focus:bg-white focus:ring-4 focus:ring-teal-tint/70 focus:outline-none"
              >
                <option value="">Pilih jenis kelamin</option>
                <option value="MALE">Laki-laki</option>
                <option value="FEMALE">Perempuan</option>
                <option value="OTHER">Lainnya</option>
              </select>
            </div>
          </div>
        </div>

        <div>
          <label
            htmlFor="reg-password"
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
              id="reg-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              minLength={8}
              aria-invalid={Boolean(fieldErrors.password?.[0])}
              aria-describedby={
                fieldErrors.password?.[0] ? "reg-password-error" : undefined
              }
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 8 karakter"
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
          {fieldErrors.password?.[0] && (
            <p id="reg-password-error" className="mt-1 text-xs text-red-700">
              {fieldErrors.password[0]}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="reg-confirm-password"
            className="mb-1.5 block text-xs font-semibold text-pine-dark"
          >
            Konfirmasi Password
          </label>
          <div className="relative flex items-center">
            <ShieldCheck
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 h-4 w-4 text-pine-muted"
            />
            <input
              id="reg-confirm-password"
              type={showConfirmPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              minLength={8}
              aria-invalid={Boolean(fieldErrors.confirmPassword?.[0])}
              aria-describedby={
                fieldErrors.confirmPassword?.[0]
                  ? "reg-confirm-password-error"
                  : undefined
              }
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Ulangi password Anda"
              className="min-h-[46px] w-full rounded-xl border border-border-soft bg-surface-page pr-12 pl-10 text-sm text-pine-dark placeholder:text-pine-muted transition-all focus:border-teal-primary focus:bg-white focus:ring-4 focus:ring-teal-tint/70 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((prev) => !prev)}
              aria-pressed={showConfirmPassword}
              aria-label={
                showConfirmPassword
                  ? "Sembunyikan konfirmasi password"
                  : "Tampilkan konfirmasi password"
              }
              className="absolute right-0 flex h-[46px] w-11 items-center justify-center rounded-r-xl text-pine-muted transition-colors hover:text-teal-primary focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-teal-primary"
            >
              {showConfirmPassword ? (
                <EyeOff aria-hidden="true" className="h-4 w-4" />
              ) : (
                <Eye aria-hidden="true" className="h-4 w-4" />
              )}
            </button>
          </div>
          {fieldErrors.confirmPassword?.[0] && (
            <p
              id="reg-confirm-password-error"
              className="mt-1 text-xs text-red-700"
            >
              {fieldErrors.confirmPassword[0]}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={registerMutation.isPending}
          className="mt-2 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-teal-primary px-4 py-2.5 text-sm font-bold text-white shadow-[0_4px_14px_rgba(15,118,110,0.24)] transition-all hover:bg-teal-hover disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
        >
          <UserPlus aria-hidden="true" className="h-4 w-4 shrink-0" />
          <span>
            {registerMutation.isPending ? "Mendaftarkan Akun..." : "Buat Akun"}
          </span>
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
          href="/login"
          className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-border-soft bg-white px-4 text-sm font-semibold text-pine-dark transition-colors hover:border-teal-primary/50 hover:bg-teal-mist/70 hover:text-teal-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-primary"
        >
          <LogIn aria-hidden="true" className="h-4 w-4 shrink-0 text-teal-primary" />
          <span>Masuk ke Akun yang Sudah Ada</span>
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
        Dengan membuat akun, Anda menyetujui ketentuan reservasi dan verifikasi properti di VillaStay.
      </p>
    </div>
  );
}