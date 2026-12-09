import type { Metadata, Viewport } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Bungee, Work_Sans } from "next/font/google";

import { usesSeedData } from "@/lib/db";
import "./globals.css";

const bungee = Bungee({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-bungee",
  display: "swap",
});

const workSans = Work_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-work",
  display: "swap",
});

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
    <html lang="id" className={`${bungee.variable} ${workSans.variable}`} suppressHydrationWarning>
      <body>
        <a href="#main" className="skip-link">
          Langsung ke isi
        </a>
        <header className="site-head">
          <div className="shell head-row">
            <Link href="/" className="wordmark" aria-label="Bengkel Tangan, ke halaman utama">
              <span>Bengkel</span>
              <span className="wordmark-plate">Tangan</span>
            </Link>
            <nav className="nav" aria-label="Bagian halaman">
              <a href="#daftar">Daftar</a>
            </nav>
          </div>
        </header>
        <main id="main" tabIndex={-1} className="shell">
          {children}
        </main>
        <footer className="site-foot">
          <div className="shell foot-row">
            <span>Bengkel Tangan, dinding papan bengkel Jakarta.</span>
            <span>{usesSeedData() ? "Data contoh, bukan bengkel sungguhan." : "Data dari database bengkel."}</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
