// app/page.js
import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6 text-gray-800">
      <div className="max-w-2xl w-full bg-white border border-gray-200 rounded-2xl shadow-sm p-8 text-center space-y-8">
        <div className="space-y-3">
          <span className="px-3 py-1 text-xs font-semibold uppercase tracking-wider text-amber-800 bg-amber-100 rounded-full">
            Next.js + SWR Live Data
          </span>
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">
            Addis Eats
          </h1>
          <p className="text-gray-600 max-w-md mx-auto text-sm leading-relaxed">
            Experience real-time restaurant orders with background SWR polling, debounced live menu search, and paginated dish catalogs.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
          {/* Menu Link */}
          <Link
            href="/menu"
            className="group block p-5 rounded-xl border border-gray-200 hover:border-amber-500 hover:shadow-md transition bg-gray-50/50 hover:bg-white"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-gray-900 group-hover:text-amber-600 transition">
                Menu & Search &rarr;
              </h2>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Debounced search with zero race conditions, null keys when empty, and paginated dish results.
            </p>
          </Link>

          {/* Live Order Tracker Link */}
          <Link
            href="/orders/101"
            className="group block p-5 rounded-xl border border-gray-200 hover:border-emerald-500 hover:shadow-md transition bg-gray-50/50 hover:bg-white"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-gray-900 group-hover:text-emerald-600 transition">
                Live Order #101 &rarr;
              </h2>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Server-seeded order screen polling every 5s with fallbackData and zero loading spinners on first paint.
            </p>
          </Link>
        </div>

        <div className="border-t border-gray-100 pt-4 text-xs text-gray-400">
          Module 03 — Addis Eats Full-Stack Next.js Project
        </div>
      </div>
    </main>
  );
}