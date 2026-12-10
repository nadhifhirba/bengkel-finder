import type { Metadata, Viewport } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import "@fontsource/bungee/400.css";
import "@fontsource/work-sans/400.css";
import "@fontsource/work-sans/500.css";
import "@fontsource/work-sans/600.css";
import "@fontsource/work-sans/700.css";

import Today from "@/components/Today";
import { usesSeedData } from "@/lib/db";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3116"),
  title: "Bengkel Tangan: papan bengkel Jakarta, merah artinya siaga",
  description:
    "Dinding papan bengkel Jakarta. Merah siaga darurat, biru buka sekarang, kuning sudah tutup. Satu ketukan ke WhatsApp.",
  keywords: ["bengkel jakarta", "bengkel terdekat", "bengkel motor", "ban bocor", "mogok"],
  openGraph: {
    title: "Bengkel Tangan: papan bengkel Jakarta, merah artinya siaga",
    description: "Merah siaga darurat, biru buka sekarang, kuning sudah tutup.",
    locale: "id_ID",
    type: "website",
    images: [{ url: "/og.png", alt: "Dinding papan nama Bengkel Tangan" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Bengkel Tangan: papan bengkel Jakarta, merah artinya siaga",
    description: "Merah siaga darurat, biru buka sekarang, kuning sudah tutup.",
    images: ["/og.png"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f2f2ee",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body>
        <a href="#main" className="skip-link">
          Langsung ke isi
        </a>
        <header className="bar">
          <Link href="/" className="bar-name" aria-label="Bengkel Tangan, ke halaman utama">
            <span>Bengkel</span>
            <span className="bar-plate">Tangan</span>
          </Link>
          <Today />
        </header>
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <p className="note">
          {usesSeedData() ? "Data contoh, bukan bengkel sungguhan." : "Data dari database bengkel."}
        </p>
      </body>
    </html>
  );
}
