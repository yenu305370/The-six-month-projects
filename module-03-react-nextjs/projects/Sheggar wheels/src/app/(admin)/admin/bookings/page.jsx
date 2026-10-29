'use client';
import { useState } from 'react';
import { useDb } from '@/lib/hooks';
import { getBookings, getCars, getUsers } from '@/lib/db';
import { PageHeader, Table, StatusBadge, Loading, Pagination, EmptyState } from '@/components/ui';
import { paginate } from '@/lib/catalogue';
import { formatETB, formatDate, statusLabel } from '@/lib/format';
import { TRANSITIONS } from '@/lib/booking';

export default function AdminBookings() {
  const [s, setS] = useState(''); const [page, setPage] = useState(1);
  const { ready, data } = useDb(() => ({ b: getBookings(), c: getCars(), u: getUsers() }), []);
  if (!ready) return <Loading />;
  const rows = data.b.filter((b) => !s || b.status === s).sort((a, b) => b.createdAt.localeCompare(a.createdAt)); const pg = paginate(rows, page, 10);
  const car = (id) => { const c = data.c.find((x) => x.id === id); return c ? `${c.make} ${c.model}` : '—'; }; const un = (id) => data.u.find((x) => x.id === id)?.name || '—';
  return (
    <>
      <PageHeader title="All bookings" />
      <div className="field" style={{ maxWidth: 240, marginBottom: '1rem' }}><label htmlFor="s">Status</label><select id="s" className="select" value={s} onChange={(e) => { setS(e.target.value); setPage(1); }}><option value="">All</option>{Object.keys(TRANSITIONS).map((x) => <option key={x} value={x}>{statusLabel(x)}</option>)}</select></div>
      <Table caption="All bookings" rows={pg.items} columns={[{ label: 'ID', render: (b) => b.id.replace('bk_', '#') }, { label: 'Car', render: (b) => car(b.carId) }, { label: 'Renter', render: (b) => un(b.renterId) }, { label: 'Owner', render: (b) => un(b.ownerId) }, { label: 'Dates', render: (b) => `${formatDate(b.startDate)} – ${formatDate(b.endDate)}` }, { label: 'Total', render: (b) => formatETB(b.total) }, { label: 'Status', render: (b) => <StatusBadge status={b.status} /> }]} empty={<EmptyState title="No bookings with that status" />} />
      <Pagination page={pg.page} pages={pg.pages} onPage={setPage} />
    </>
  );
}
