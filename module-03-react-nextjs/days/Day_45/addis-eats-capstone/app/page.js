import HeroBanner from '@/components/HeroBanner';
import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="mx-auto max-w-7xl p-6 md:p-10">
      <HeroBanner />
      <section className="my-12 space-y-4 text-center">
        <h2 className="text-3xl font-extrabold text-slate-900">
          Experience Executive Ethiopian Dining
        </h2>
        <p className="mx-auto max-w-xl text-base text-slate-600">
          Fresh ingredients, real-time order tracking, and hand-crafted traditional stews
          delivered to your home or office.
        </p>
        <Link
          href="/menu"
          className="inline-block rounded-xl bg-amber-600 px-8 py-3.5 text-sm font-bold text-white shadow-lg transition-all hover:bg-amber-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 focus-visible:ring-offset-2"
        >
          Explore Our Menu
        </Link>
      </section>
    </div>
  );
}