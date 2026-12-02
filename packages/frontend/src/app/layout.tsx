import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import VFVSealBackground from '@/components/VFVSealBackground';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL
  ?? (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "ÒMEGA - Survival Universe on Base",
    template: "%s | ÒMEGA",
  },
  description: "A lore-driven survival universe built on Base. Play offline, then optionally record a score on-chain.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "ÒMEGA",
    title: "ÒMEGA - Survival Universe on Base",
    description: "An offline-first survival game with optional Base score recording.",
    images: [{ url: "/icons/icon-512x512.png", width: 512, height: 512, alt: "ÒMEGA app emblem" }],
  },
  twitter: {
    card: "summary",
    title: "ÒMEGA - Survival Universe on Base",
    description: "An offline-first survival game with optional Base score recording.",
    images: ["/icons/icon-512x512.png"],
  },
  manifest: "/manifest.json",
  icons: {
    icon: [{ url: "/favicon.ico" }, { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" }],
    apple: "/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#080B12",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased scroll-smooth`}>
      <body className="min-h-full flex flex-col bg-[#080B12] text-[#F5F1E8]">
        <Providers>
          <VFVSealBackground opacity={0.06}>
            <div className="flex-1 flex flex-col relative z-10">
              {children}
            </div>
          </VFVSealBackground>
        </Providers>
      </body>
    </html>
  );
}
