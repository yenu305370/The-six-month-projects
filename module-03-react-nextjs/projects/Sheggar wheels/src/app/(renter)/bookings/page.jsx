'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useDb } from '@/lib/hooks';
import { getBookings, getCars } from '@/lib/db';
import { useSession } from '@/components/Providers';
import { PageHeader, Table, StatusBadge, EmptyState, Loading, Pagination } from '@/components/ui';
import { paginate } from '@/lib/catalogue';
import { toCSV, downloadCSV } from '@/lib/csv';
import { formatETB, formatDate, statusLabel } from '@/lib/format';
import { TRANSITIONS } from '@/lib/booking';
import { MonthlyChart } from '@/components/ChartsLazy';
import { monthlySeries } from '@/lib/analytics';

const STATUSES = Object.keys(TRANSITIONS);
export default function Bookings() {
  const { user } = useSession(); const [status, setStatus] = useState(''); const [page, setPage] = useState(1);
  const { ready, data } = useDb(() => ({ b: getBookings().filter((b) => b.renterId === user?.id), cars: getCars() }), [user?.id]);
  if (!ready) return <Loading />;
  const car = (id) => data.cars.find((c) => c.id === id); const name = (id) => (car(id) ? `${car(id).make} ${car(id).model}` : 'Removed car');
  const list = data.b.filter((b) => !status || b.status === status).sort((a, b) => b.startDate.localeCompare(a.startDate)); const pg = paginate(list, page, 8);
  const cols = [{ label: 'Car', render: (b) => <Link href={`/bookings/${b.id}`}>{name(b.carId)}</Link> }, { label: 'Pick-up', render: (b) => formatDate(b.startDate) }, { label: 'Return', render: (b) => formatDate(b.endDate) }, { label: 'Total', render: (b) => formatETB(b.total) }, { label: 'Payment', render: (b) => <StatusBadge status={b.paymentStatus} /> }, { label: 'Status', render: (b) => <StatusBadge status={b.status} /> }];
  const exportCsv = () => downloadCSV('my-bookings.csv', toCSV(list, [{ label: 'Booking ID', key: 'id' }, { label: 'Car', value: (b) => name(b.carId) }, { label: 'Pick-up', key: 'startDate' }, { label: 'Return', key: 'endDate' }, { label: 'Days', key: 'days' }, { label: 'Total (ETB)', key: 'total' }, { label: 'Status', value: (b) => b.status }]));
  return (
    <>
      <PageHeader title="Booking history" actions={<button className="btn btn-ghost" onClick={exportCsv} disabled={!list.length}>Export CSV</button>} />
      <section className="card booking-analytics" aria-labelledby="booking-analytics-title">
        <div className="booking-analytics-heading">
          <div>
            <p className="eyebrow">Analytics</p>
            <h2 id="booking-analytics-title">Booking activity</h2>
          </div>
          <div className="booking-stat"><strong>{data.b.length}</strong><span className="muted small">total bookings</span></div>
        </div>
        <MonthlyChart kind="line" data={monthlySeries(data.b, () => 1)} label="Bookings" />
      </section>
      <div className="field" style={{ maxWidth: 260, marginBottom: '1rem' }}><label htmlFor="st">Filter by status</label><select id="st" className="select" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}><option value="">All statuses</option>{STATUSES.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}</select></div>
      <Table caption="Your booking history" columns={cols} rows={pg.items} empty={<EmptyState title={data.b.length ? 'No bookings with that status' : 'You have no bookings yet'} action={<Link className="btn btn-primary" href="/cars">Browse cars</Link>}>{data.b.length ? 'Pick a different status filter.' : 'Requests you make will be listed here.'}</EmptyState>} />
      <Pagination page={pg.page} pages={pg.pages} onPage={setPage} />
    </>
  );
}
