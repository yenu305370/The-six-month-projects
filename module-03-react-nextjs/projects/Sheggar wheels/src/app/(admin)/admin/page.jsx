'use client';
import Link from 'next/link';
import { useDb } from '@/lib/hooks';
import { getUsers, getCars, getBookings, getDisputes } from '@/lib/db';
import { MonthlyChart, CategoryChart } from '@/components/ChartsLazy';
import { PageHeader, Stat, Table, Loading, Alert } from '@/components/ui';
import { monthlySeries, countBy, COMPLETED_RENTAL_STATUSES } from '@/lib/analytics';
import { formatETB, statusLabel } from '@/lib/format';
import { TRANSITIONS } from '@/lib/booking';

export default function AdminHome() {
  const { ready, data } = useDb(() => ({ u: getUsers(), c: getCars(), b: getBookings(), d: getDisputes() }), []);
  if (!ready) return <Loading />;
  const { u, c, b, d } = data; const by = countBy(b, 'status'); const cat = Object.keys(TRANSITIONS).map((s) => ({ name: statusLabel(s).replace('In progress', 'Active'), value: by[s] || 0 }));
  const pendingCars = c.filter((x) => x.status === 'pending').length; const openD = d.filter((x) => x.status === 'open').length;
  const fee = b.filter((booking) => COMPLETED_RENTAL_STATUSES.includes(booking.status)).reduce((sum, booking) => sum + booking.fee, 0);
  return (
    <>
      <PageHeader title="Platform overview" />
      {(pendingCars > 0 || openD > 0) && <div className="stack" style={{ marginBottom: '1.5rem' }}>{pendingCars > 0 && <Alert type="warn"><Link href="/admin/listings">{pendingCars} listing{pendingCars > 1 ? 's' : ''} waiting for approval</Link></Alert>}{openD > 0 && <Alert type="warn"><Link href="/admin/disputes">{openD} open dispute{openD > 1 ? 's' : ''}</Link></Alert>}</div>}
      <div className="stats">
        <Stat label="Total users" value={u.length} hint={`${u.filter((x) => x.status === 'active').length} active`} /><Stat label="Approved cars" value={c.filter((x) => x.status === 'approved').length} hint={`${pendingCars} pending`} /><Stat label="Bookings" value={b.length} /><Stat label="Mock platform fee" value={formatETB(fee)} hint="Completed trips only" />
      </div>
      <div className="form-grid" style={{ marginTop: '2rem', gridTemplateColumns: 'repeat(auto-fit,minmax(320px,1fr))' }}>
        <section className="card"><h2>Bookings by status</h2><CategoryChart data={cat} label="Bookings by status" /></section>
        <section className="card"><h2>Monthly booking volume</h2><MonthlyChart kind="line" data={monthlySeries(b, () => 1, () => true)} label="Bookings" /></section>
      </div>
      <h2 style={{ marginTop: '2rem' }}>Bookings by status (table)</h2>
      <Table caption="Bookings by status" rows={cat.map((x) => ({ id: x.name, ...x }))} columns={[{ label: 'Status', key: 'name' }, { label: 'Bookings', key: 'value' }]} />
    </>
  );
}
