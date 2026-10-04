import Link from "next/link";

export default function HomePage() {
  const highlights = [
    { title: "Special Siga Tibs", tag: "Sizzling", price: "450 ETB" },
    { title: "Doro Wat", tag: "Slow-Cooked", price: "520 ETB" },
    { title: "Beyaynetu Platter", tag: "Fasting / Veggie", price: "320 ETB" },
  ];

  return (
    <main className="mx-auto max-w-6xl px-6 py-16">
      {/* Hero */}
      <section className="flex flex-col items-center justify-center text-center">
        <span className="rounded-full bg-amber-100 px-4 py-1 text-xs font-bold uppercase tracking-wider text-amber-900 dark:bg-amber-950 dark:text-amber-300">
          Fast Delivery Across Addis Ababa
        </span>
        <h1 className="mt-6 text-4xl font-extrabold tracking-tight sm:text-6xl max-w-3xl">
          Authentic Ethiopian flavors, cooked fresh and delivered warm.
        </h1>
        <p className="mt-4 max-w-xl text-lg text-stone-600 dark:text-stone-400">
          From savory tibs to hearty fasting combos, order your favorite traditional meals directly to your doorstep.
        </p>

        <div className="mt-8 flex gap-4">
          <Link
            href="/menu"
            className="rounded-xl bg-amber-600 px-7 py-3 text-base font-bold text-white shadow-md hover:bg-amber-700 transition"
          >
            Order Now
          </Link>
          <Link
            href="/menu"
            className="rounded-xl border border-stone-300 bg-white px-7 py-3 text-base font-semibold text-stone-800 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800 transition"
          >
            View Full Menu
          </Link>
        </div>
      </section>

      {/* Featured Highlights Grid */}
      <section className="mt-20">
        <h2 className="text-2xl font-bold tracking-tight text-center sm:text-left mb-6">
          Today's Popular Picks
        </h2>
        <div className="grid gap-6 sm:grid-cols-3">
          {highlights.map((dish) => (
            <div
              key={dish.title}
              className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-stone-900"
            >
              <span className="text-xs font-semibold uppercase text-amber-600 dark:text-amber-400">
                {dish.tag}
              </span>
              <h3 className="mt-2 text-xl font-bold">{dish.title}</h3>
              <p className="mt-4 text-lg font-extrabold text-stone-900 dark:text-stone-100">
                {dish.price}
              </p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}