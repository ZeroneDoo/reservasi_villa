import type { Metadata } from "next";
import { OwnerVerificationView } from "@/presentation/modules/owner/components/owner-verification-view";

export const metadata: Metadata = {
  title: "Verifikasi Identitas Owner | VillaStay",
};

export default function OwnerVerificationPage() {
  return <OwnerVerificationView />;
}