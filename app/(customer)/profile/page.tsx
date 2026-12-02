import { Metadata } from "next";
import { CustomerProfileView } from "@/presentation/modules/customer/components/customer-profile-view";

export const metadata: Metadata = {
  title: "Profil & Kredensial Saya | VillaStay",
  description:
    "Kelola foto profil, informasi kontak, dan keamanan akun VillaStay Anda.",
};

export default function CustomerProfilePage() {
  return (
    <main className="min-h-screen bg-surface-page">
      <CustomerProfileView />
    </main>
  );
}