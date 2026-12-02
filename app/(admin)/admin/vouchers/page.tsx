import type { Metadata } from "next";
import { AdminVouchersView } from "@/presentation/modules/admin/components/admin-vouchers-view";

export const metadata: Metadata = {
  title: "Kelola Voucher | Panel Admin VillaStay",
};

export default function AdminVouchersPage() {
  return <AdminVouchersView />;
}