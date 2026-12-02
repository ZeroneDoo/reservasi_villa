import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { AppProviders } from "@/presentation/providers/app-providers";
import { AppShell } from "@/presentation/components/app-shell";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "VillaStay | Sewa & Reservasi Villa Terverifikasi",
  description:
    "Temukan villa pribadi terverifikasi, jadwalkan survey lokasi, dan ajukan penawaran harga langsung kepada pemilik.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={inter.className}>
      <body className="flex min-h-screen flex-col bg-surface-page text-pine-dark antialiased">
        <AppProviders>
          <AppShell>{children}</AppShell>
        </AppProviders>
      </body>
    </html>
  );
}