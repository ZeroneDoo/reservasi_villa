import { Metadata } from "next";
import { BecomeOwnerView } from "@/presentation/modules/owner/components/become-owner-view";

export const metadata: Metadata = {
  title: "Daftar Sebagai Pemilik Villa | VillaStay",
  description:
    "Ajukan verifikasi identitas untuk mendaftarkan dan mengelola properti villa Anda di VillaStay.",
};

export default function BecomeOwnerPage() {
  return <BecomeOwnerView />;
}