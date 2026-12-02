"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
  AlertCircle,
  Building2,
  CalendarCheck,
  CalendarRange,
  Camera,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  Phone,
  RefreshCw,
  Save,
  ShieldCheck,
  Star,
  Trash2,
  User,
  Users,
} from "lucide-react";
import { useToast } from "@/presentation/components/toast-provider";
import {
  useCustomerProfile,
  useRemoveCustomerAvatar,
  useUpdateCustomerCredentials,
  useUpdateCustomerProfile,
  useUploadCustomerAvatar,
} from "../hooks/use-customer-profile";

type GenderOption = "MALE" | "FEMALE" | "OTHER" | "";

interface CredentialFieldErrors {
  email?: string;
  newPassword?: string;
  confirmNewPassword?: string;
  currentPassword?: string;
}

function formatDateId(dateInput: string) {
  return new Date(dateInput).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function CustomerProfileView() {
  const toast = useToast();
  const { update: updateSession } = useSession();

  const {
    data: profileData,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useCustomerProfile();

  const updateProfileMutation = useUpdateCustomerProfile();
  const uploadAvatarMutation = useUploadCustomerAvatar();
  const removeAvatarMutation = useRemoveCustomerAvatar();
  const updateCredentialsMutation = useUpdateCustomerCredentials();

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // State Form Profil Publik & Avatar
  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [gender, setGender] = useState<GenderOption>("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [avatarLoadError, setAvatarLoadError] = useState(false);

  // State Form Kredensial Akun
  const [email, setEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [credentialErrors, setCredentialErrors] =
    useState<CredentialFieldErrors>({});

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    if (!profileData) return;
    setFullName(profileData.profile.fullName || "");
    setPhoneNumber(profileData.profile.phoneNumber || "");
    setGender((profileData.profile.gender as GenderOption) || "");
    setAvatarUrl(profileData.profile.avatar || null);
    setAvatarLoadError(false);
    setEmail(profileData.email || "");
  }, [profileData]);

  // Evaluasi kriteria kata sandi baru secara real-time
  const passwordRules = useMemo(
    () => [
      {
        id: "min-length",
        label: "Minimal 8 karakter",
        valid: newPassword.length >= 8,
      },
      {
        id: "max-length",
        label: "Maksimal 72 karakter",
        valid: newPassword.length > 0 && newPassword.length <= 72,
      },
      {
        id: "has-letter",
        label: "Mengandung huruf (A-Z / a-z)",
        valid: /[A-Za-z]/.test(newPassword),
      },
      {
        id: "has-number",
        label: "Mengandung angka (0-9)",
        valid: /[0-9]/.test(newPassword),
      },
    ],
    [newPassword]
  );

  const isNewPasswordValid =
    newPassword.length === 0 || passwordRules.every((rule) => rule.valid);

  const isConfirmMismatch =
    confirmNewPassword.length > 0 && newPassword !== confirmNewPassword;

  const isConfirmMatched =
    newPassword.length > 0 &&
    confirmNewPassword.length > 0 &&
    newPassword === confirmNewPassword;

  async function handleAvatarFileChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    try {
      const uploaded = await uploadAvatarMutation.mutateAsync(file);
      setAvatarUrl(uploaded.avatarUrl);
      setAvatarLoadError(false);

      await updateSession({
        name: fullName.trim() || profileData?.profile.fullName,
        image: uploaded.avatarUrl,
      });

      toast.success(
        "Foto Profil Diperbarui",
        "Avatar baru Anda berhasil diunggah dan diterapkan."
      );
    } catch (err) {
      toast.error(
        "Gagal Mengunggah Foto",
        err instanceof Error ? err.message : "Terjadi kesalahan unggah."
      );
    }
  }

  async function handleRemoveAvatar() {
    try {
      await removeAvatarMutation.mutateAsync();
      setAvatarUrl(null);
      setAvatarLoadError(false);

      await updateSession({
        name: fullName.trim() || profileData?.profile.fullName,
        image: null,
      });

      toast.success(
        "Foto Profil Dihapus",
        "Tampilan kembali menggunakan inisial nama Anda."
      );
    } catch (err) {
      toast.error(
        "Gagal Menghapus Foto",
        err instanceof Error ? err.message : "Terjadi kesalahan."
      );
    }
  }

  async function handleSaveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedName = fullName.trim();
    if (trimmedName.length < 3) {
      toast.error("Nama Terlalu Pendek", "Masukkan minimal 3 karakter.");
      return;
    }

    try {
      await updateProfileMutation.mutateAsync({
        fullName: trimmedName,
        phoneNumber: phoneNumber.trim() || null,
        gender: gender || null,
        avatar: avatarUrl,
      });

      await updateSession({
        name: trimmedName,
        image: avatarUrl,
      });

      toast.success(
        "Profil Berhasil Disimpan",
        "Nama tampilan dan informasi kontak Anda telah diperbarui."
      );
    } catch (err) {
      toast.error(
        "Gagal Menyimpan Profil",
        err instanceof Error ? err.message : "Terjadi kesalahan saat menyimpan."
      );
    }
  }

  function validateCredentialsForm(): CredentialFieldErrors {
    const errors: CredentialFieldErrors = {};
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errors.email = "Format alamat email tidak valid.";
    }

    if (newPassword.length > 0) {
      if (newPassword.length < 8) {
        errors.newPassword = "Kata sandi baru minimal 8 karakter.";
      } else if (newPassword.length > 72) {
        errors.newPassword = "Kata sandi baru maksimal 72 karakter.";
      } else if (
        !/[A-Za-z]/.test(newPassword) ||
        !/[0-9]/.test(newPassword)
      ) {
        errors.newPassword =
          "Kata sandi baru harus mengandung kombinasi huruf dan angka.";
      } else if (currentPassword && newPassword === currentPassword) {
        errors.newPassword =
          "Kata sandi baru harus berbeda dari kata sandi saat ini.";
      }

      if (!confirmNewPassword) {
        errors.confirmNewPassword = "Konfirmasi kata sandi baru wajib diisi.";
      } else if (newPassword !== confirmNewPassword) {
        errors.confirmNewPassword =
          "Konfirmasi kata sandi tidak cocok dengan kata sandi baru.";
      }
    } else if (confirmNewPassword.length > 0) {
      errors.newPassword = "Isi kata sandi baru terlebih dahulu.";
    }

    if (!currentPassword) {
      errors.currentPassword =
        "Kata sandi saat ini wajib diisi untuk memverifikasi perubahan.";
    }

    return errors;
  }

  async function handleSaveCredentials(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    const validationErrors = validateCredentialsForm();
    setCredentialErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    try {
      const result = await updateCredentialsMutation.mutateAsync({
        currentPassword,
        email: email.trim().toLowerCase(),
        newPassword: newPassword || undefined,
        confirmNewPassword: confirmNewPassword || undefined,
      });

      if (result.emailChanged) {
        await updateSession({ email: result.email });
      }

      setCredentialErrors({});
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      setShowCurrentPassword(false);
      setShowNewPassword(false);
      setShowConfirmPassword(false);

      toast.success(
        "Kredensial Akun Diperbarui",
        result.emailChanged && result.passwordChanged
          ? "Alamat email dan kata sandi baru berhasil disimpan."
          : result.emailChanged
            ? "Alamat email login berhasil diperbarui."
            : "Kata sandi akun berhasil diperbarui."
      );
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Periksa kembali data Anda.";

      if (message.toLowerCase().includes("saat ini")) {
        setCredentialErrors((prev) => ({
          ...prev,
          currentPassword: message,
        }));
      } else if (message.toLowerCase().includes("email")) {
        setCredentialErrors((prev) => ({
          ...prev,
          email: message,
        }));
      } else if (message.toLowerCase().includes("sandi baru")) {
        setCredentialErrors((prev) => ({
          ...prev,
          newPassword: message,
        }));
      }

      toast.error("Gagal Memperbarui Kredensial", message);
    }
  }

  const displayInitial =
    (fullName || profileData?.email || "C").trim().charAt(0).toUpperCase() ||
    "C";

  return (
    <div className="pb-12">
      {/* Header Halaman Profil Customer */}
      <div
        className="border-b border-border-soft py-7"
        style={{
          backgroundImage:
            "radial-gradient(circle at 12% 20%, rgba(15, 118, 110, 0.12), transparent 42%), radial-gradient(circle at 88% 15%, rgba(184, 74, 39, 0.08), transparent 38%)",
        }}
      >
        <div className="app-container flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-pine-dark sm:text-3xl">
              Pengaturan Profil &amp; Kredensial
            </h1>
            <p className="mt-1 text-sm text-pine-muted">
              Kelola foto profil, informasi kontak untuk reservasi dan survey,
              serta keamanan login akun Anda.
            </p>
          </div>

          {/* <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 self-start rounded-xl border border-border-soft bg-white px-4 text-xs font-semibold text-pine-dark transition-colors hover:bg-teal-mist disabled:opacity-60 sm:self-auto"
          >
            <RefreshCw
              aria-hidden="true"
              className={`h-4 w-4 text-teal-primary ${
                isFetching ? "animate-spin" : ""
              }`}
            />
            <span>{isFetching ? "Memuat..." : "Muat Ulang"}</span>
          </button> */}
        </div>
      </div>

      <div className="app-container mt-8">
        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="h-80 animate-pulse rounded-2xl border border-border-soft bg-white lg:col-span-4" />
            <div className="space-y-6 lg:col-span-8">
              <div className="h-64 animate-pulse rounded-2xl border border-border-soft bg-white" />
              <div className="h-72 animate-pulse rounded-2xl border border-border-soft bg-white" />
            </div>
          </div>
        ) : isError || !profileData ? (
          <div
            role="alert"
            className="rounded-2xl border border-rose-200 bg-white p-8 text-center"
          >
            <AlertCircle
              aria-hidden="true"
              className="mx-auto h-8 w-8 text-rose-700"
            />
            <p className="mt-2 text-base font-bold text-pine-dark">
              Gagal Memuat Data Profil
            </p>
            <p className="mt-1 text-xs text-pine-muted sm:text-sm">
              Terjadi gangguan saat mengambil informasi akun Customer Anda.
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-teal-primary px-5 text-xs font-semibold text-white transition-colors hover:bg-teal-hover"
            >
              Muat Ulang
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Kolom Kiri: Kartu Foto Profil & Ringkasan Akun Customer */}
            <div className="space-y-6 lg:col-span-4">
              {/* Kartu Foto Profil */}
              <section className="rounded-2xl border border-border-soft bg-white p-6">
                <div className="flex flex-col items-center text-center">
                  <div className="relative">
                    {avatarUrl && !avatarLoadError ? (
                      <img
                        src={avatarUrl}
                        alt={`Foto profil ${fullName || "Customer"}`}
                        width={96}
                        height={96}
                        onError={() => setAvatarLoadError(true)}
                        className="h-24 w-24 rounded-full border-2 border-teal-primary/30 object-cover"
                      />
                    ) : (
                      <div
                        aria-hidden="true"
                        className="flex h-24 w-24 items-center justify-center rounded-full border-2 border-teal-primary/25 bg-teal-tint text-3xl font-bold text-teal-hover"
                      >
                        {displayInitial}
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploadAvatarMutation.isPending}
                      aria-label="Unggah foto profil baru"
                      title="Ganti foto profil"
                      className="absolute right-0 bottom-0 inline-flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-teal-primary text-white shadow-sm transition-colors hover:bg-teal-hover disabled:opacity-60"
                    >
                      {uploadAvatarMutation.isPending ? (
                        <Loader2
                          aria-hidden="true"
                          className="h-4 w-4 animate-spin"
                        />
                      ) : (
                        <Camera aria-hidden="true" className="h-4 w-4" />
                      )}
                    </button>
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    onChange={handleAvatarFileChange}
                    className="hidden"
                  />

                  <h2 className="mt-4 text-base font-bold text-pine-dark">
                    {profileData.profile.fullName}
                  </h2>
                  <p className="mt-0.5 text-xs text-pine-muted">
                    {profileData.email}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-md border border-teal-primary/20 bg-teal-tint px-2.5 py-1 text-[11px] font-semibold text-teal-hover">
                      <ShieldCheck aria-hidden="true" className="h-3.5 w-3.5" />
                      <span>Akun Penyewa (Customer)</span>
                    </span>
                  </div>

                  <p className="mt-3 text-[11px] leading-relaxed text-pine-muted">
                    Gunakan foto profil yang jelas (JPG, PNG, WEBP, maks. 3 MB).
                    Nama dan foto Anda tampil pada obrolan negosiasi dengan
                    pemilik villa serta ulasan menginap.
                  </p>

                  <div className="mt-4 flex w-full flex-col gap-2 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploadAvatarMutation.isPending}
                      className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-border-soft bg-white px-3 text-xs font-semibold text-pine-dark transition-colors hover:bg-teal-mist disabled:opacity-60"
                    >
                      <Camera
                        aria-hidden="true"
                        className="h-4 w-4 text-teal-primary"
                      />
                      <span>
                        {uploadAvatarMutation.isPending
                          ? "Mengunggah..."
                          : "Ganti Foto"}
                      </span>
                    </button>

                    {avatarUrl && (
                      <button
                        type="button"
                        onClick={handleRemoveAvatar}
                        disabled={updateProfileMutation.isPending}
                        className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/70 px-3 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100 disabled:opacity-60"
                      >
                        <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                        <span>Hapus</span>
                      </button>
                    )}
                  </div>
                </div>
              </section>

              {/* Kartu Ringkasan Akun & Aktivitas Customer */}
              <section className="rounded-2xl border border-border-soft bg-white p-5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-tint text-teal-primary">
                      <User aria-hidden="true" className="h-4 w-4" />
                    </span>
                    <div>
                      <h3 className="text-sm font-bold text-pine-dark">
                        Ringkasan Akun &amp; Aktivitas
                      </h3>
                      <p className="text-[11px] text-pine-muted">
                        Bergabung sejak {formatDateId(profileData.createdAt)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between rounded-lg bg-teal-mist/50 px-3 py-2">
                    <span className="text-pine-muted">Status Keanggotaan</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-teal-hover">
                      <CheckCircle2 aria-hidden="true" className="h-3.5 w-3.5" />
                      <span>
                        {profileData.status === "ACTIVE"
                          ? "Aktif"
                          : profileData.status}
                      </span>
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-1">
                    <Link
                      href="/reservations"
                      className="rounded-xl border border-border-soft p-2.5 text-center transition-colors hover:border-teal-primary/40 hover:bg-teal-mist/40"
                    >
                      <CalendarRange
                        aria-hidden="true"
                        className="mx-auto h-4 w-4 text-teal-primary"
                      />
                      <p className="mt-1 text-base font-bold text-pine-dark">
                        {profileData.stats.reservationsCount}
                      </p>
                      <p className="text-[11px] text-pine-muted">Reservasi</p>
                    </Link>

                    <Link
                      href="/surveys"
                      className="rounded-xl border border-border-soft p-2.5 text-center transition-colors hover:border-teal-primary/40 hover:bg-teal-mist/40"
                    >
                      <CalendarCheck
                        aria-hidden="true"
                        className="mx-auto h-4 w-4 text-teal-primary"
                      />
                      <p className="mt-1 text-base font-bold text-pine-dark">
                        {profileData.stats.surveysCount}
                      </p>
                      <p className="text-[11px] text-pine-muted">Survey</p>
                    </Link>

                    <div className="rounded-xl border border-border-soft p-2.5 text-center">
                      <Star
                        aria-hidden="true"
                        className="mx-auto h-4 w-4 text-terracotta-accent"
                      />
                      <p className="mt-1 text-base font-bold text-pine-dark">
                        {profileData.stats.reviewsCount}
                      </p>
                      <p className="text-[11px] text-pine-muted">Ulasan</p>
                    </div>
                  </div>

                  <div className="mt-3 rounded-xl border border-border-soft bg-surface-page/70 p-3.5">
                    <div className="flex items-start gap-2.5">
                      <Building2
                        aria-hidden="true"
                        className="mt-0.5 h-4 w-4 shrink-0 text-teal-primary"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-pine-dark">
                          Punya Properti Villa?
                        </p>
                        <p className="mt-0.5 text-[11px] leading-relaxed text-pine-muted">
                          {profileData.latestOwnerApplication?.status ===
                            "PENDING"
                            ? "Pengajuan verifikasi Owner Anda sedang ditinjau Admin."
                            : profileData.latestOwnerApplication?.status ===
                              "REJECTED"
                              ? "Pengajuan verifikasi Owner sebelumnya ditolak. Anda dapat mengajukan ulang."
                              : "Daftarkan properti villa Anda dan kelola reservasi langsung dari penyewa."}
                        </p>
                        <Link
                          href="/become-owner"
                          className="mt-2 inline-flex min-h-[36px] items-center text-xs font-semibold text-teal-primary hover:underline"
                        >
                          {profileData.latestOwnerApplication
                            ? "Lihat Status Pengajuan Owner"
                            : "Daftar Sebagai Pemilik Villa"}
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            </div>

            {/* Kolom Kanan: Form Profil Publik & Form Kredensial */}
            <div className="space-y-6 lg:col-span-8">
              {/* Form 1: Informasi Profil Publik & Kontak */}
              <form
                onSubmit={handleSaveProfile}
                className="rounded-2xl border border-border-soft bg-white p-6"
              >
                <div className="border-b border-border-soft pb-4">
                  <h2 className="text-base font-bold text-pine-dark">
                    Informasi Profil &amp; Kontak
                  </h2>
                  <p className="mt-0.5 text-xs text-pine-muted">
                    Informasi ini digunakan untuk data tamu saat reservasi,
                    koordinasi jadwal survey lokasi, dan tampilan ulasan villa.
                  </p>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {/* Nama Lengkap / Tampilan */}
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="customer-profile-fullname"
                      className="block text-xs font-semibold text-pine-dark"
                    >
                      Nama Lengkap <span className="text-rose-700">*</span>
                    </label>
                    <div className="relative mt-1.5">
                      <User
                        aria-hidden="true"
                        className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-pine-muted"
                      />
                      <input
                        id="customer-profile-fullname"
                        type="text"
                        required
                        minLength={3}
                        maxLength={100}
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Masukkan nama lengkap Anda"
                        className="min-h-[44px] w-full rounded-xl border border-border-soft bg-white pr-3.5 pl-10 text-sm text-pine-dark placeholder:text-pine-muted/70 focus:border-teal-primary focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Nomor Telepon / WhatsApp */}
                  <div>
                    <label
                      htmlFor="customer-profile-phone"
                      className="block text-xs font-semibold text-pine-dark"
                    >
                      Nomor Telepon / WhatsApp
                    </label>
                    <div className="relative mt-1.5">
                      <Phone
                        aria-hidden="true"
                        className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-pine-muted"
                      />
                      <input
                        id="customer-profile-phone"
                        type="tel"
                        maxLength={25}
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        placeholder="Contoh: 081234567890"
                        className="min-h-[44px] w-full rounded-xl border border-border-soft bg-white pr-3.5 pl-10 text-sm text-pine-dark placeholder:text-pine-muted/70 focus:border-teal-primary focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Jenis Kelamin */}
                  <div>
                    <label
                      htmlFor="customer-profile-gender"
                      className="block text-xs font-semibold text-pine-dark"
                    >
                      Jenis Kelamin
                    </label>
                    <div className="relative mt-1.5">
                      <Users
                        aria-hidden="true"
                        className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-pine-muted"
                      />
                      <select
                        id="customer-profile-gender"
                        value={gender}
                        onChange={(e) =>
                          setGender(e.target.value as GenderOption)
                        }
                        className="min-h-[44px] w-full rounded-xl border border-border-soft bg-white pr-3.5 pl-10 text-sm text-pine-dark focus:border-teal-primary focus:outline-none"
                      >
                        <option value="">Pilih jenis kelamin</option>
                        <option value="MALE">Laki-laki</option>
                        <option value="FEMALE">Perempuan</option>
                        <option value="OTHER">Lainnya</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-end border-t border-border-soft pt-4">
                  <button
                    type="submit"
                    disabled={updateProfileMutation.isPending}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-teal-primary px-5 text-xs font-semibold text-white transition-colors hover:bg-teal-hover disabled:opacity-60"
                  >
                    {updateProfileMutation.isPending ? (
                      <Loader2
                        aria-hidden="true"
                        className="h-4 w-4 animate-spin"
                      />
                    ) : (
                      <Save aria-hidden="true" className="h-4 w-4" />
                    )}
                    <span>
                      {updateProfileMutation.isPending
                        ? "Menyimpan..."
                        : "Simpan Profil"}
                    </span>
                  </button>
                </div>
              </form>

              {/* Form 2: Keamanan & Kredensial Akun */}
              <form
                onSubmit={handleSaveCredentials}
                noValidate
                className="rounded-2xl border border-border-soft bg-white p-6"
              >
                <div className="border-b border-border-soft pb-4">
                  <h2 className="text-base font-bold text-pine-dark">
                    Kredensial &amp; Keamanan Akun
                  </h2>
                  <p className="mt-0.5 text-xs text-pine-muted">
                    Perbarui alamat email login atau ganti kata sandi akun.
                    Setiap perubahan wajib dikonfirmasi dengan kata sandi saat
                    ini.
                  </p>
                </div>

                <div className="mt-5 space-y-4">
                  {/* Alamat Email Login */}
                  <div>
                    <label
                      htmlFor="customer-account-email"
                      className="block text-xs font-semibold text-pine-dark"
                    >
                      Alamat Email Login <span className="text-rose-700">*</span>
                    </label>
                    <div className="relative mt-1.5">
                      <Mail
                        aria-hidden="true"
                        className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-pine-muted"
                      />
                      <input
                        id="customer-account-email"
                        type="email"
                        required
                        aria-invalid={Boolean(credentialErrors.email)}
                        aria-describedby={
                          credentialErrors.email
                            ? "customer-account-email-error"
                            : undefined
                        }
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (credentialErrors.email) {
                            setCredentialErrors((prev) => ({
                              ...prev,
                              email: undefined,
                            }));
                          }
                        }}
                        placeholder="nama@domain.com"
                        className={`min-h-[44px] w-full rounded-xl border bg-white pr-3.5 pl-10 text-sm text-pine-dark placeholder:text-pine-muted/70 focus:outline-none ${credentialErrors.email
                          ? "border-rose-400 focus:border-rose-500"
                          : "border-border-soft focus:border-teal-primary"
                          }`}
                      />
                    </div>
                    {credentialErrors.email && (
                      <p
                        id="customer-account-email-error"
                        role="alert"
                        className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-rose-700"
                      >
                        <AlertCircle
                          aria-hidden="true"
                          className="h-3.5 w-3.5 shrink-0"
                        />
                        <span>{credentialErrors.email}</span>
                      </p>
                    )}
                  </div>

                  {/* Baris Kata Sandi Baru & Konfirmasi */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {/* Kolom Kata Sandi Baru + Validasi di Bawah Input */}
                    <div>
                      <label
                        htmlFor="customer-new-password"
                        className="block text-xs font-semibold text-pine-dark"
                      >
                        Kata Sandi Baru{" "}
                        <span className="font-normal text-pine-muted">
                          (opsional)
                        </span>
                      </label>
                      <div className="relative mt-1.5">
                        <KeyRound
                          aria-hidden="true"
                          className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-pine-muted"
                        />
                        <input
                          id="customer-new-password"
                          type={showNewPassword ? "text" : "password"}
                          aria-invalid={Boolean(
                            credentialErrors.newPassword ||
                            (newPassword.length > 0 && !isNewPasswordValid)
                          )}
                          aria-describedby="customer-new-password-validation"
                          value={newPassword}
                          onChange={(e) => {
                            setNewPassword(e.target.value);
                            if (
                              credentialErrors.newPassword ||
                              credentialErrors.confirmNewPassword
                            ) {
                              setCredentialErrors((prev) => ({
                                ...prev,
                                newPassword: undefined,
                                confirmNewPassword: undefined,
                              }));
                            }
                          }}
                          placeholder="Minimal 8 karakter (huruf & angka)"
                          autoComplete="new-password"
                          className={`min-h-[44px] w-full rounded-xl border bg-white pr-11 pl-10 text-sm text-pine-dark placeholder:text-pine-muted/70 focus:outline-none ${credentialErrors.newPassword
                            ? "border-rose-400 focus:border-rose-500"
                            : "border-border-soft focus:border-teal-primary"
                            }`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowNewPassword((prev) => !prev)}
                          aria-label={
                            showNewPassword
                              ? "Sembunyikan kata sandi baru"
                              : "Tampilkan kata sandi baru"
                          }
                          className="absolute top-1/2 right-1 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-pine-muted hover:text-pine-dark"
                        >
                          {showNewPassword ? (
                            <EyeOff aria-hidden="true" className="h-4 w-4" />
                          ) : (
                            <Eye aria-hidden="true" className="h-4 w-4" />
                          )}
                        </button>
                      </div>

                      {/* Validasi & Daftar Kriteria Kata Sandi Baru */}
                      <div
                        id="customer-new-password-validation"
                        aria-live="polite"
                        className="mt-2 space-y-1.5"
                      >
                        {credentialErrors.newPassword && (
                          <p
                            role="alert"
                            className="flex items-center gap-1.5 text-xs font-medium text-rose-700"
                          >
                            <AlertCircle
                              aria-hidden="true"
                              className="h-3.5 w-3.5 shrink-0"
                            />
                            <span>{credentialErrors.newPassword}</span>
                          </p>
                        )}

                        <ul className="space-y-1 rounded-lg border border-border-soft bg-surface-page/70 px-3 py-2 text-[11px]">
                          {passwordRules.map((rule) => (
                            <li
                              key={rule.id}
                              className={`flex items-center gap-1.5 transition-colors ${rule.valid
                                ? "font-medium text-teal-hover"
                                : newPassword.length > 0
                                  ? "text-rose-700"
                                  : "text-pine-muted"
                                }`}
                            >
                              {rule.valid ? (
                                <Check
                                  aria-hidden="true"
                                  className="h-3.5 w-3.5 shrink-0 text-teal-primary"
                                />
                              ) : (
                                <span
                                  aria-hidden="true"
                                  className={`inline-block h-1.5 w-1.5 shrink-0 rounded-full ${newPassword.length > 0
                                    ? "bg-rose-500"
                                    : "bg-pine-muted/50"
                                    }`}
                                />
                              )}
                              <span>{rule.label}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Kolom Konfirmasi Kata Sandi Baru + Validasi di Bawah Input */}
                    <div>
                      <label
                        htmlFor="customer-confirm-password"
                        className="block text-xs font-semibold text-pine-dark"
                      >
                        Konfirmasi Kata Sandi Baru
                      </label>
                      <div className="relative mt-1.5">
                        <KeyRound
                          aria-hidden="true"
                          className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-pine-muted"
                        />
                        <input
                          id="customer-confirm-password"
                          type={showConfirmPassword ? "text" : "password"}
                          aria-invalid={Boolean(
                            credentialErrors.confirmNewPassword ||
                            isConfirmMismatch
                          )}
                          aria-describedby="customer-confirm-password-validation"
                          value={confirmNewPassword}
                          onChange={(e) => {
                            setConfirmNewPassword(e.target.value);
                            if (credentialErrors.confirmNewPassword) {
                              setCredentialErrors((prev) => ({
                                ...prev,
                                confirmNewPassword: undefined,
                              }));
                            }
                          }}
                          placeholder="Ulangi kata sandi baru"
                          autoComplete="new-password"
                          className={`min-h-[44px] w-full rounded-xl border bg-white pr-11 pl-10 text-sm text-pine-dark placeholder:text-pine-muted/70 focus:outline-none ${credentialErrors.confirmNewPassword ||
                            isConfirmMismatch
                            ? "border-rose-400 focus:border-rose-500"
                            : "border-border-soft focus:border-teal-primary"
                            }`}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setShowConfirmPassword((prev) => !prev)
                          }
                          aria-label={
                            showConfirmPassword
                              ? "Sembunyikan konfirmasi kata sandi"
                              : "Tampilkan konfirmasi kata sandi"
                          }
                          className="absolute top-1/2 right-1 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-pine-muted hover:text-pine-dark"
                        >
                          {showConfirmPassword ? (
                            <EyeOff aria-hidden="true" className="h-4 w-4" />
                          ) : (
                            <Eye aria-hidden="true" className="h-4 w-4" />
                          )}
                        </button>
                      </div>

                      {/* Validasi Kecocokan Konfirmasi Kata Sandi */}
                      <div
                        id="customer-confirm-password-validation"
                        aria-live="polite"
                        className="mt-2"
                      >
                        {credentialErrors.confirmNewPassword ? (
                          <p
                            role="alert"
                            className="flex items-center gap-1.5 text-xs font-medium text-rose-700"
                          >
                            <AlertCircle
                              aria-hidden="true"
                              className="h-3.5 w-3.5 shrink-0"
                            />
                            <span>{credentialErrors.confirmNewPassword}</span>
                          </p>
                        ) : isConfirmMismatch ? (
                          <p
                            role="alert"
                            className="flex items-center gap-1.5 text-xs font-medium text-rose-700"
                          >
                            <AlertCircle
                              aria-hidden="true"
                              className="h-3.5 w-3.5 shrink-0"
                            />
                            <span>
                              Konfirmasi kata sandi tidak cocok dengan kata
                              sandi baru.
                            </span>
                          </p>
                        ) : isConfirmMatched ? (
                          <p className="flex items-center gap-1.5 text-xs font-medium text-teal-hover">
                            <CheckCircle2
                              aria-hidden="true"
                              className="h-3.5 w-3.5 shrink-0 text-teal-primary"
                            />
                            <span>Konfirmasi kata sandi cocok.</span>
                          </p>
                        ) : (
                          <p className="text-[11px] text-pine-muted">
                            Kosongkan kedua kolom password jika hanya mengubah
                            email.
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Konfirmasi Password Saat Ini */}
                  <div className="rounded-xl border border-teal-primary/20 bg-teal-tint/45 p-4">
                    <label
                      htmlFor="customer-current-password"
                      className="block text-xs font-semibold text-pine-dark"
                    >
                      Kata Sandi Saat Ini (Wajib untuk Konfirmasi){" "}
                      <span className="text-rose-700">*</span>
                    </label>
                    <p className="mt-0.5 text-[11px] text-pine-muted">
                      Masukkan kata sandi yang sedang Anda gunakan untuk
                      memverifikasi perubahan email atau kata sandi.
                    </p>
                    <div className="relative mt-2">
                      <Lock
                        aria-hidden="true"
                        className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-teal-primary"
                      />
                      <input
                        id="customer-current-password"
                        type={showCurrentPassword ? "text" : "password"}
                        required
                        aria-invalid={Boolean(credentialErrors.currentPassword)}
                        aria-describedby={
                          credentialErrors.currentPassword
                            ? "customer-current-password-error"
                            : undefined
                        }
                        value={currentPassword}
                        onChange={(e) => {
                          setCurrentPassword(e.target.value);
                          if (credentialErrors.currentPassword) {
                            setCredentialErrors((prev) => ({
                              ...prev,
                              currentPassword: undefined,
                            }));
                          }
                        }}
                        placeholder="Masukkan kata sandi saat ini"
                        autoComplete="current-password"
                        className={`min-h-[44px] w-full rounded-xl border bg-white pr-11 pl-10 text-sm text-pine-dark placeholder:text-pine-muted/70 focus:outline-none ${credentialErrors.currentPassword
                          ? "border-rose-400 focus:border-rose-500"
                          : "border-border-soft focus:border-teal-primary"
                          }`}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setShowCurrentPassword((prev) => !prev)
                        }
                        aria-label={
                          showCurrentPassword
                            ? "Sembunyikan kata sandi saat ini"
                            : "Tampilkan kata sandi saat ini"
                        }
                        className="absolute top-1/2 right-1 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-pine-muted hover:text-pine-dark"
                      >
                        {showCurrentPassword ? (
                          <EyeOff aria-hidden="true" className="h-4 w-4" />
                        ) : (
                          <Eye aria-hidden="true" className="h-4 w-4" />
                        )}
                      </button>
                    </div>

                    {/* Pesan Validasi Kata Sandi Saat Ini */}
                    {credentialErrors.currentPassword && (
                      <p
                        id="customer-current-password-error"
                        role="alert"
                        className="mt-2 flex items-center gap-1.5 text-xs font-medium text-rose-700"
                      >
                        <AlertCircle
                          aria-hidden="true"
                          className="h-3.5 w-3.5 shrink-0"
                        />
                        <span>{credentialErrors.currentPassword}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-end border-t border-border-soft pt-4">
                  <button
                    type="submit"
                    disabled={updateCredentialsMutation.isPending}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-teal-primary px-5 text-xs font-semibold text-white transition-colors hover:bg-teal-hover disabled:opacity-60"
                  >
                    {updateCredentialsMutation.isPending ? (
                      <Loader2
                        aria-hidden="true"
                        className="h-4 w-4 animate-spin"
                      />
                    ) : (
                      <KeyRound aria-hidden="true" className="h-4 w-4" />
                    )}
                    <span>
                      {updateCredentialsMutation.isPending
                        ? "Memverifikasi..."
                        : "Perbarui Kredensial"}
                    </span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}