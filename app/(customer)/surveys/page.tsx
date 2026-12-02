import { Metadata } from "next";
import { CustomerSurveysView } from "@/presentation/modules/survey/components/customer-surveys-view";

export const metadata: Metadata = {
  title: "Jadwal Survey Lokasi | VillaStay",
  description:
    "Pantau status pengajuan kunjungan survey lokasi villa dan kelola jadwal temu dengan pemilik properti.",
};

export default function CustomerSurveysPage() {
  return (
    <main className="min-h-screen bg-surface-page">
      <CustomerSurveysView />
    </main>
  );
}