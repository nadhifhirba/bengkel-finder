import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  themeColor: "#EAB308",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "Bengkel Finder — Bengkel Terpercaya di Jakarta",
    template: "%s | Bengkel Finder",
  },
  description: "Temukan bengkel motor dan mobil terdekat di Jakarta. Community-verified trust signal, emergency ready, rain-aware.",
  keywords: ["bengkel jakarta", "bengkel terdekat", "bengkel motor", "bengkel mobil", "ban bocor jakarta", "darurat mogok"],
  authors: [{ name: "NHADesign" }],
  openGraph: {
    title: "Bengkel Finder — Bengkel Terpercaya di Jakarta",
    description: "Temukan bengkel terdekat. Community-verified, rain-aware.",
    locale: "id_ID",
    type: "website",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Bengkel Finder" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Bengkel Finder Jakarta",
    description: "Bengkel motor & mobil terdekat. Emergency ready. Rain-aware.",
    images: ["/og.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <a href="#main" className="skip-link">Langsung ke konten</a>
        {children}
      </body>
    </html>
  );
}
