import { Suspense } from "react";
import { Metadata } from "next";
import { VillaCatalogView } from "@/presentation/modules/villa/components/villa-catalog-view";

export const metadata: Metadata = {
  title: "Cari Villa Terverifikasi Langsung Pemilik | VillaStay",
  description:
    "Temukan villa terverifikasi di Bandung dan sekitarnya tanpa biaya perantara. Tersedia fitur survey lokasi dan negosiasi harga.",
};

export default function VillasPage() {
  return (
    <Suspense
      fallback={
        <div className="app-container py-12">
          <div className="h-48 animate-pulse rounded-xl bg-white" />
        </div>
      }
    >
      <VillaCatalogView />
    </Suspense>
  );
}