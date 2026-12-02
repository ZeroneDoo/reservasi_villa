import { Metadata } from "next";
import { OwnerProfileView } from "@/presentation/modules/owner/components/owner-profile-view";

export const metadata: Metadata = {
  title: "Profil & Kredensial | Portal Owner VillaStay",
  description:
    "Kelola foto profil, nama tampilan, informasi kontak, dan kredensial login pemilik properti.",
};

export default function OwnerProfilePage() {
  return <OwnerProfileView />;
}