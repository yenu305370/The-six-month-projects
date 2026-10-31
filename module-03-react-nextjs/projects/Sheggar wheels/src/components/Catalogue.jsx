'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import CarCard from './CarCard';
import { LoadingCards, EmptyState, Pagination, PageHeader, Alert } from './ui';
import { useDb } from '@/lib/hooks';
import { getCars, getUsers, getBookings, getReviews, ratingFor } from '@/lib/db';
import { readFilters, applyFilters, paginate, SORTS } from '@/lib/catalogue';
import { NEIGHBOURHOODS } from '@/lib/seed';
import { todayISO } from '@/lib/format';

export default function Catalogue({ searchParams = {} }) {
  const router = useRouter();
  const sp = { get: (key) => {
    const value = searchParams[key];
    return Array.isArray(value) ? value[0] || '' : value || '';
  } };
  const f = readFilters(sp);
  const [q, setQ] = useState(f.q);
  useEffect(() => setQ(f.q), [f.q]);
  const { ready, data } = useDb(() => ({ cars: getCars(), users: getUsers(), bookings: getBookings(), reviews: getReviews() }), []);
  const update = (patch) => {
    const p = new URLSearchParams(sp.toString());
    Object.entries(patch).forEach(([k, v]) => (v === '' || v == null ? p.delete(k) : p.set(k, v)));
    if (!('page' in patch)) p.delete('page'); // filters changed: reset to page 1
    router.replace(`/cars${p.toString() ? `?${p}` : ''}`, { scroll: false });
  };
  const hrefFor = (n) => { const p = new URLSearchParams(sp.toString()); n > 1 ? p.set('page', n) : p.delete('page'); return `/cars?${p}`; };
  const results = ready ? applyFilters(data.cars, f, data.bookings, data.users) : [];
  const pg = paginate(results, f.page);
  const rangeBad = f.from && f.to && f.to < f.from; const priceBad = f.min && f.max && Number(f.min) > Number(f.max);
  const hasFilters = ['q', 'neighbourhood', 'min', 'max', 'transmission', 'seats', 'from', 'to'].some((k) => f[k]);
  return (
    <div className="container page">
      <PageHeader title="Browse cars" sub="Approved listings from owners across Addis Ababa." />
      <div className="catalogue">
        <form className="card stack" role="search" aria-label="Filter cars" onSubmit={(e) => e.preventDefault()}>
          <div className="field"><label htmlFor="q">Search make or model</label><input id="q" type="search" className="input" value={q} onChange={(e) => { setQ(e.target.value); update({ q: e.target.value }); }} placeholder="e.g. Corolla" /></div>
          <div className="field"><label htmlFor="nb">Neighbourhood</label><select id="nb" className="select" value={f.neighbourhood} onChange={(e) => update({ neighbourhood: e.target.value })}><option value="">Anywhere</option>{Object.keys(NEIGHBOURHOODS).map((n) => <option key={n}>{n}</option>)}</select></div>
          <div className="form-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
            <div className="field"><label htmlFor="min">Min ETB/day</label><input id="min" type="number" min="0" inputMode="numeric" className="input" value={f.min} onChange={(e) => update({ min: e.target.value })} /></div>
            <div className="field"><label htmlFor="max">Max ETB/day</label><input id="max" type="number" min="0" inputMode="numeric" className="input" value={f.max} onChange={(e) => update({ max: e.target.value })} /></div>
          </div>
          {priceBad && <Alert type="warn">Minimum price is above the maximum.</Alert>}
          <div className="field"><label htmlFor="tr">Transmission</label><select id="tr" className="select" value={f.transmission} onChange={(e) => update({ transmission: e.target.value })}><option value="">Any</option><option>Automatic</option><option>Manual</option></select></div>
          <div className="field"><label htmlFor="st">Minimum seats</label><select id="st" className="select" value={f.seats} onChange={(e) => update({ seats: e.target.value })}><option value="">Any</option>{[4, 5, 7, 12].map((s) => <option key={s} value={s}>{s}+</option>)}</select></div>
          <div className="form-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
            <div className="field"><label htmlFor="from">Pick-up</label><input id="from" type="date" min={todayISO()} className="input" value={f.from} onChange={(e) => update({ from: e.target.value })} /></div>
            <div className="field"><label htmlFor="to">Return</label><input id="to" type="date" min={f.from || todayISO()} className="input" value={f.to} onChange={(e) => update({ to: e.target.value })} /></div>
          </div>
          {rangeBad && <Alert type="warn">Return date is before pick-up.</Alert>}
          <div className="field"><label htmlFor="sort">Sort by</label><select id="sort" className="select" value={f.sort} onChange={(e) => update({ sort: e.target.value })}>{SORTS.map((s) => <option key={s.v} value={s.v}>{s.l}</option>)}</select></div>
          {hasFilters && <button type="button" className="btn btn-ghost" onClick={() => { setQ(''); router.replace('/cars', { scroll: false }); }}>Clear filters</button>}
        </form>
        <section aria-live="polite">
          {!ready ? <LoadingCards count={6} /> : (
            <>
              <p className="muted" style={{ marginBottom: '1rem' }}>{pg.total} {pg.total === 1 ? 'car' : 'cars'} found · page {pg.page} of {pg.pages}</p>
              {pg.total === 0 ? <EmptyState title="No cars match your filters" action={hasFilters ? <button className="btn" onClick={() => { setQ(''); router.replace('/cars'); }}>Clear filters</button> : null}>Try a wider price range, another neighbourhood or different dates.</EmptyState>
                : <div className="grid-cards">{pg.items.map((c) => <CarCard key={c.id} car={c} rating={ratingFor(c.id, data.reviews)} query={f.from ? `?from=${f.from}&to=${f.to || f.from}` : ''} />)}</div>}
              <Pagination page={pg.page} pages={pg.pages} hrefFor={hrefFor} />
            </>
          )}
        </section>
      </div>
    </div>
  );
}
