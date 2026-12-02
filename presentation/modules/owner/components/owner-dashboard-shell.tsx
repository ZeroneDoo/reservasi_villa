"use client";

import {
  Building2,
  CalendarCheck,
  CalendarRange,
  ExternalLink,
  LayoutDashboard,
  MessageSquare,
  ShieldCheck,
  UserCog,
} from "lucide-react";
import {
  DashboardNavSection,
  DashboardShell,
} from "@/presentation/modules/dashboard/components/dashboard-shell";
import { useUnreadMessagesCount } from "@/presentation/modules/chat/hooks/use-chat";
import { useOwnerOverview } from "../hooks/use-owner-portal";

export function OwnerDashboardShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: overview } = useOwnerOverview();
  const unreadChatCount = useUnreadMessagesCount(true);

  const sections: DashboardNavSection[] = [
    {
      title: "Utama",
      items: [
        {
          label: "Dashboard",
          href: "/owner",
          Icon: LayoutDashboard,
          exact: true,
        },
      ],
    },
    {
      title: "Properti & Operasional",
      items: [
        {
          label: "Villa Saya",
          href: "/owner/villas",
          Icon: Building2,
          badgeCount: overview?.summary.totalVillas ?? 0,
        },
        {
          label: "Jadwal Survey",
          href: "/owner/surveys",
          Icon: CalendarCheck,
          badgeCount: overview?.summary.pendingSurveysCount ?? 0,
        },
        {
          label: "Reservasi Masuk",
          href: "/owner/reservations",
          Icon: CalendarRange,
          badgeCount: overview?.summary.activeReservationsCount ?? 0,
        },
        {
          label: "Pesan",
          href: "/owner/conversations",
          Icon: MessageSquare,
          badgeCount: unreadChatCount,
        },
      ],
    },
    {
      title: "Akun & Katalog",
      items: [
        {
          label: "Profil & Akun",
          href: "/owner/profile",
          Icon: UserCog,
        },
        {
          label: "Verifikasi Owner",
          href: "/owner/verification",
          Icon: ShieldCheck,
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
    <DashboardShell portalLabel="Portal Owner" sections={sections} profileHref="/owner/profile">
      {children}
    </DashboardShell>
  );
}