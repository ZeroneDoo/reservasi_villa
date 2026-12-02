import type { Metadata } from "next";
import { AdminUsersView } from "@/presentation/modules/admin/components/admin-users-view";

export const metadata: Metadata = {
  title: "Kelola Pengguna | Panel Admin VillaStay",
};

export default function AdminUsersPage() {
  return <AdminUsersView />;
}