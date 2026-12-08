import type { Metadata, Viewport } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Anton, Barlow_Condensed } from "next/font/google";

import { usesSeedData } from "@/lib/db";
import "./globals.css";

const anton = Anton({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-anton",
  display: "swap",
});

const barlow = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-barlow",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3116"),
  title: "Bengkel Finder: papan nama bengkel Jakarta",
  description:
    "Bengkel Jakarta dengan nomor WhatsApp dan rute peta. Yang jaga darurat ada di urutan atas.",
  keywords: ["bengkel jakarta", "bengkel terdekat", "bengkel motor", "ban bocor", "mogok"],
  openGraph: {
    title: "Bengkel Finder: papan nama bengkel Jakarta",
    description: "Bengkel Jakarta dengan nomor WhatsApp dan rute. Yang jaga darurat di atas.",
    locale: "id_ID",
    type: "website",
    images: [{ url: "/og.png", alt: "Papan nama bengkel di Bengkel Finder" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Bengkel Finder: papan nama bengkel Jakarta",
    description: "Bengkel Jakarta dengan nomor WhatsApp dan rute. Yang jaga darurat di atas.",
    images: ["/og.png"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#efe9dc",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="id" className={`${anton.variable} ${barlow.variable}`} suppressHydrationWarning>
      <body>
        <a href="#main" className="skip-link">
          Langsung ke isi
        </a>
        <header className="site-head">
          <div className="shell head-row">
            <Link href="/" className="wordmark" aria-label="Bengkel Finder, ke halaman utama">
              Bengkel Finder
            </Link>
            <nav className="nav" aria-label="Bagian halaman">
              <a href="#cuaca">Cuaca</a>
              <a href="#daftar">Daftar</a>
            </nav>
          </div>
        </header>
        <main id="main" tabIndex={-1} className="shell">
          {children}
        </main>
        <footer className="site-foot">
          <div className="shell foot-row">
            <span>Bengkel Finder, papan nama bengkel Jakarta.</span>
            <span>{usesSeedData() ? "Data contoh, bukan bengkel sungguhan." : "Data dari database bengkel."}</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
