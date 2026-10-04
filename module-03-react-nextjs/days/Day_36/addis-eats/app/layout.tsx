import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Addis Eats | Authentic Ethiopian Food Delivery",
  description: "Freshly prepared Doro Wat, Siga Tibs, and Veggie Beyaynetu in Addis Ababa.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-stone-50 text-stone-900 antialiased dark:bg-stone-950 dark:text-stone-100">
        {/* Navigation Bar */}
        <header className="sticky top-0 z-50 border-b border-stone-200 bg-white/90 backdrop-blur-md dark:border-stone-800 dark:bg-stone-900/90">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
            <Link
              href="/"
              className="text-2xl font-black tracking-tight text-amber-600 dark:text-amber-500"
            >
              Addis Eats
            </Link>
            <nav className="flex items-center gap-6 text-sm font-semibold">
              <Link href="/" className="hover:text-amber-600 transition-colors">
                Home
              </Link>
              <Link href="/menu" className="hover:text-amber-600 transition-colors">
                Menu
              </Link>
              <Link
                href="/cart"
                className="rounded-full bg-amber-600 px-4 py-1.5 text-white shadow-sm hover:bg-amber-700 transition-colors"
              >
                Cart
              </Link>
            </nav>
          </div>
        </header>

        {/* Dynamic Page Content */}
        <div className="flex-1">{children}</div>

        {/* Global Footer */}
        <footer className="border-t border-stone-200 bg-white py-8 text-center text-sm text-stone-500 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-400">
          <p>© {new Date().getFullYear()} Addis Eats. Freshly prepared in Addis Ababa.</p>
        </footer>
      </body>
    </html>
  );
}