import localFont from "next/font/local";
import { siteUrl } from "@/lib/site";
import { getSession } from "@/lib/auth";
import Navbar from "@/components/layout/Navbar";
import ToastProvider from "@/components/ui/ToastProvider";
import "./globals.css";
import "leaflet/dist/leaflet.css";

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

export default async function RootLayout({ children }) {
  const session = await getSession();

  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className={`${geistSans.variable} antialiased`}>
        <ToastProvider>
          <Navbar session={session} />
          {children}
        </ToastProvider>
      </body>
    </html>
  );
}
