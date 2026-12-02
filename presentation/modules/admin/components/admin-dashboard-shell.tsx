"use client";

import {
  Building2,
  CalendarRange,
  ExternalLink,
  LayoutDashboard,
  ShieldCheck,
  TicketPercent,
  Users,
} from "lucide-react";
import {
  DashboardNavSection,
  DashboardShell,
} from "@/presentation/modules/dashboard/components/dashboard-shell";
import { useAdminOverview } from "../hooks/use-admin-portal";

export function AdminDashboardShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: overview } = useAdminOverview();

  const sections: DashboardNavSection[] = [
    {
      title: "Utama",
      items: [
        {
          label: "Dashboard",
          href: "/admin",
          Icon: LayoutDashboard,
          exact: true,
        },
      ],
    },
    {
      title: "Moderasi & Pengawasan",
      items: [
        {
          label: "Verifikasi Owner",
          href: "/admin/verifications",
          Icon: ShieldCheck,
          badgeCount: overview?.summary.pendingApplicationsCount ?? 0,
        },
        {
          label: "Moderasi Villa",
          href: "/admin/villas",
          Icon: Building2,
          badgeCount: overview?.summary.pendingVillasCount ?? 0,
        },
        {
          label: "Monitor Reservasi",
          href: "/admin/reservations",
          Icon: CalendarRange,
        },
      ],
    },
    {
      title: "Promosi & Akses",
      items: [
        {
          label: "Kelola Pengguna",
          href: "/admin/users",
          Icon: Users,
        },
        {
          label: "Kelola Voucher",
          href: "/admin/vouchers",
          Icon: TicketPercent,
        },
        {
          label: "Katalog Publik",
          href: "/villas",
          Icon: ExternalLink,
        },
      ],
    },
  ];

  return (
    <DashboardShell portalLabel="Panel Admin" sections={sections}>
      {children}
    </DashboardShell>
  );
}