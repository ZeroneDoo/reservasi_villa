import type { Metadata } from "next";
import { OwnerSurveysView } from "@/presentation/modules/owner/components/owner-surveys-view";

export const metadata: Metadata = {
  title: "Jadwal Survey Masuk | VillaStay",
};

export default function OwnerSurveysPage() {
  return <OwnerSurveysView />;
}