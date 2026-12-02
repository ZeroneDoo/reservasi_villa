import { AppUserRole } from "@/types/next-auth";

export interface NavMenuItem {
  label: string;
  href: string;
  isAvailable: boolean;
}

export const PUBLIC_NAV_ITEMS: NavMenuItem[] = [
  {
    label: "Katalog Villa",
    href: "/villas",
    isAvailable: true,
  },
];

export const ROLE_NAV_ITEMS: Record<AppUserRole, NavMenuItem[]> = {
  CUSTOMER: [
    {
      label: "Profil Saya",
      href: "/profile",
      isAvailable: true,
    },
    {
      label: "Reservasi Saya",
      href: "/reservations",
      isAvailable: true,
    },
    {
      label: "Jadwal Survey",
      href: "/surveys",
      isAvailable: true,
    },
    {
      label: "Daftar Jadi Pemilik Villa",
      href: "/become-owner",
      isAvailable: true,
    },
  ],
  OWNER: [
    {
      label: "Kembali ke Dashboard",
      href: "/owner",
      isAvailable: true,
    },
  ],
  ADMIN: [
    {
      label: "Kembali ke Dashboard",
      href: "/admin",
      isAvailable: true,
    },
    {
      label: "Verifikasi Owner",
      href: "/admin/owner-applications",
      isAvailable: false,
    },
    {
      label: "Moderasi Villa",
      href: "/admin/villas",
      isAvailable: false,
    },
  ],
};

export const ROLE_LABELS: Record<AppUserRole, string> = {
  ADMIN: "Administrator",
  OWNER: "Pemilik Villa",
  CUSTOMER: "Customer",
};