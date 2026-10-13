import localFont from "next/font/local";
import { Suspense } from "react";
import { siteUrl } from "@/lib/site";
import SessionNavbar from "@/components/layout/SessionNavbar";
import "./globals.css";

const geistSans = localFont({
  src: "./fonts/Geist.woff2",
  variable: "--font-geist-sans",
  display: "swap",
  weight: "100 900",
});

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Addis Eats | Authentic Ethiopian Dining",
    template: "%s | Addis Eats",
  },
  description:
    "Authentic Ethiopian dining delivered fresh in Addis Ababa. Experience slow-simmered Doro Wat, colorful fasting favorites, and warm Ethiopian hospitality.",
  applicationName: "Addis Eats",
  keywords: [
    "Addis Eats",
    "Ethiopian Food",
    "Addis Ababa",
    "Doro Wat",
    "Ethiopian Dining",
    "Food Delivery",
  ],
  authors: [{ name: "Yenenesh" }],
  creator: "Yenenesh",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "Addis Eats",
    title: "Addis Eats | Authentic Ethiopian Dining",
    description:
      "Authentic Ethiopian food, made for sharing. Slow-simmered Doro Wat to colorful fasting favorites, delivered fresh in Addis Ababa.",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Addis Eats | Authentic Ethiopian Dining",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Addis Eats | Authentic Ethiopian Dining",
    description:
      "Authentic Ethiopian food, made for sharing. Delivered fresh in Addis Ababa.",
    images: ["/opengraph-image"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className={`${geistSans.variable} antialiased`}>
        <a
          href="#main-content"
          className="sr-only z-50 rounded-lg bg-white px-4 py-3 font-bold text-orange-900 shadow-lg focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to content
        </a>
        <Suspense fallback={<NavbarFallback />}>
          <SessionNavbar />
        </Suspense>
        <div id="main-content" tabIndex="-1">
          {children}
        </div>
      </body>
    </html>
  );
}

function NavbarFallback() {
  return (
    <header
      aria-hidden="true"
      className="sticky top-0 z-40 border-b border-[var(--border)] bg-white/95 shadow-[0_2px_12px_rgba(44,30,20,0.04)] backdrop-blur-xl"
    >
      <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-600 text-sm font-black text-white">AE</span>
          <span className="flex flex-col leading-tight">
            <span className="text-sm font-extrabold tracking-[0.12em] text-orange-800">ADDIS EATS</span>
            <span className="mt-1 text-[10px] font-medium text-stone-500">An Ethiopian table</span>
          </span>
        </div>
        <span className="h-10 w-28 rounded-full bg-orange-50 lg:w-40" />
      </div>
    </header>
  );
}
