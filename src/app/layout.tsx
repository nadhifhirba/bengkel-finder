import type { Metadata, Viewport } from "next";
import { SwRegister } from '@/components/sw-register';
import Link from "next/link";
import type { ReactNode } from "react";
import "@fontsource/bungee/400.css";
import "@fontsource/work-sans/400.css";
import "@fontsource/work-sans/500.css";
import "@fontsource/work-sans/600.css";
import "@fontsource/work-sans/700.css";

import { Mark, Wordmark } from "@/components/logo";
import Today from "@/components/Today";
import { usesSeedData } from "@/lib/db";
import "./globals.css";

export const metadata: Metadata = {
  appleWebApp: { capable: true, title: 'Bengkel', statusBarStyle: 'default' },
  icons: { icon: [{ url: '/icon.svg', type: 'image/svg+xml' }], apple: '/icons/apple-touch-icon.png' },
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3116"),
  title: "Bengkel Tangan: bengkel motor Jakarta yang buka sekarang",
  description:
    "Daftar bengkel Jakarta menurut jam buka dan jarak. Siaga darurat paling atas, satu ketukan ke WhatsApp.",
  keywords: ["bengkel jakarta", "bengkel terdekat", "bengkel motor", "ban bocor", "mogok"],
  openGraph: {
    title: "Bengkel Tangan: bengkel motor Jakarta yang buka sekarang",
    description: "Siaga darurat, buka sekarang, dan sudah tutup dalam satu daftar.",
    locale: "id_ID",
    type: "website",
    images: [{ url: "/og.png", alt: "Daftar bengkel Bengkel Tangan" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Bengkel Tangan: bengkel motor Jakarta yang buka sekarang",
    description: "Siaga darurat, buka sekarang, dan sudah tutup dalam satu daftar.",
    images: ["/og.png"],
  },
};

export const viewport: Viewport = {
  viewportFit: 'cover',
  width: "device-width",
  initialScale: 1,
  themeColor: "#f1ede4",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body>
        <SwRegister />
        <a href="#main" className="skip-link">
          Langsung ke isi
        </a>
        <header className="bar">
          <Link href="/" className="bar-name" aria-label="Bengkel Tangan, ke halaman utama">
            <Mark className="bar-mark" />
            <Wordmark className="bar-word" />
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
