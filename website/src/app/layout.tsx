import type { Metadata } from "next";
import "./globals.css";
import { MotionProvider } from "@/components/MotionContext";
import { SiteFooter, SiteHeader } from "@/components/SiteShell";

export const metadata: Metadata = {
  metadataBase: new URL("https://beyond-the-gavel.vercel.app"),
  title: "BEYOND THE GAVEL — IPL 2027 Auction Intelligence & Media Platform",
  description:
    "Can Data Science Think Like an IPL Franchise? Source-audited player scouting, ten franchise war rooms, auction predictions, projected XIs, and interactive editorial journalism for IPL 2027.",
  openGraph: {
    title: "BEYOND THE GAVEL — IPL 2027 Auction Intelligence & Media Platform",
    description:
      "Can Data Science Think Like an IPL Franchise? 10 franchises, 282 shortlisted players, 6,915 Cricsheet matches, and pre-auction projections for TATA IPL 2027.",
    url: "https://beyond-the-gavel.vercel.app",
    siteName: "BEYOND THE GAVEL",
    type: "website",
    images: [
      {
        url: "/images/generated/stadium-hero.jpg",
        width: 1200,
        height: 630,
        alt: "Beyond the Gavel — Floodlit night cricket stadium ahead of the IPL 2027 Auction",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "BEYOND THE GAVEL — IPL 2027 Auction Intelligence",
    description:
      "Can Data Science Think Like an IPL Franchise? Pre-auction projections, franchise war rooms, and The Auction Story for IPL 2027.",
    images: ["/images/generated/stadium-hero.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      style={
        {
          "--font-serif": "'Playfair Display', Georgia, 'Times New Roman', serif",
          "--font-sans": "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
          "--font-mono": "'JetBrains Mono', ui-monospace, SFMono-Regular, monospace",
        } as React.CSSProperties
      }
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Playfair+Display:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-midnight font-sans text-offwhite antialiased selection:bg-electric/30 selection:text-offwhite">
        <MotionProvider>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-electric focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-midnight"
          >
            Skip to main content
          </a>
          <SiteHeader />
          <main id="main-content" className="min-h-[75vh]">
            {children}
          </main>
          <SiteFooter />
        </MotionProvider>
      </body>
    </html>
  );
}
