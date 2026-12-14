import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import Script from "next/script";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
};

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://calcgrid.site"),
  title: {
    default: "CalcGrid — AI, Cloud & SaaS Cost Calculators",
    template: "%s | CalcGrid",
  },
  description:
    "Free, fast, privacy-first calculators for AI API token pricing, cloud infrastructure bills, and SaaS unit economics. Built for developers and founders.",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://calcgrid.site",
    siteName: "CalcGrid",
    title: "CalcGrid — AI, Cloud & SaaS Cost Calculators",
    description:
      "Free, fast, privacy-first calculators for AI API token pricing, cloud infrastructure bills, and SaaS unit economics.",
  },
  twitter: {
    card: "summary_large_image",
    title: "CalcGrid — AI, Cloud & SaaS Cost Calculators",
    description:
      "Free, fast, privacy-first calculators for AI API token pricing, cloud infrastructure bills, and SaaS unit economics.",
  },
};

const ADSENSE_CLIENT_ID = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;
const hasValidAdSenseId =
  typeof ADSENSE_CLIENT_ID === "string" && /^ca-pub-\d{10,20}$/.test(ADSENSE_CLIENT_ID);

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en-US"
      className={`${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-white text-slate-900 font-sans">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-blue-600 focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white focus:shadow-md"
        >
          Skip to main content
        </a>

        <SiteHeader />

        <main id="main-content" className="flex-1">
          {children}
        </main>

        <SiteFooter />

        {hasValidAdSenseId ? (
          <Script
            id="google-adsense"
            async
            strategy="afterInteractive"
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT_ID}`}
            crossOrigin="anonymous"
          />
        ) : null}
      </body>
    </html>
  );
}
