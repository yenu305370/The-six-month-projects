'use client';

export default function DashboardError({ error, reset }) {
  return (
    <main className="mx-auto max-w-3xl p-6 md:p-10">
      <section role="alert" className="rounded-3xl border border-rose-200 bg-white p-8 shadow-sm">
        <p className="text-xs font-black uppercase tracking-[0.16em] text-rose-700">Dashboard unavailable</p>
        <h1 className="mt-2 text-2xl font-black text-slate-900">We couldn’t load the order summary</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">The order data may be temporarily unavailable. Try loading the dashboard again.</p>
        {process.env.NODE_ENV === 'development' && error?.message && <p className="mt-4 rounded-xl bg-rose-50 p-3 text-xs text-rose-800">{error.message}</p>}
        <button type="button" onClick={reset} className="mt-5 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white hover:bg-orange-700">Try again</button>
      </section>
    </main>
  );
}
