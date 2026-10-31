'use client';
import Link from 'next/link';
import { useDb } from '@/lib/hooks';
import { getBookings, getCars, getDisputes } from '@/lib/db';
import { useSession } from '@/components/Providers';
import { PageHeader, Stat, Table, StatusBadge, EmptyState, Loading } from '@/components/ui';
import { formatETB, formatDate, relativeTime, todayISO } from '@/lib/format';

export default function Dashboard() {
  const { ready: sessionReady, user } = useSession();
  const { ready, data } = useDb(() => ({ bookings: getBookings().filter((b) => b.renterId === user?.id), cars: getCars(), disputes: getDisputes() }), [user?.id]);
  if (!sessionReady || !user || !ready) return <Loading />;
  const { bookings, cars } = data; const t = todayISO(); const car = (id) => cars.find((c) => c.id === id);
  const upcoming = bookings.filter((b) => ['requested', 'confirmed'].includes(b.status) && b.endDate >= t).sort((a, b) => a.startDate.localeCompare(b.startDate));
  const completed = bookings.filter((b) => ['completed', 'reviewed', 'resolved'].includes(b.status)); const cancelled = bookings.filter((b) => ['cancelled', 'declined'].includes(b.status));
  const spend = bookings.filter((b) => ['held', 'paid'].includes(b.paymentStatus)).reduce((s, b) => s + b.total, 0);
  const next = upcoming[0];
  const alerts = [...bookings].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 4).map((b) => ({ id: b.id, text: `${car(b.carId)?.make} ${car(b.carId)?.model}: booking is ${b.status.replace('_', ' ')}`, at: b.updatedAt }));
  const cols = [
    { label: 'Car', render: (b) => <Link href={`/bookings/${b.id}`}>{car(b.carId) ? `${car(b.carId).make} ${car(b.carId).model}` : 'Removed car'}</Link> },
    { label: 'Dates', render: (b) => `${formatDate(b.startDate)} – ${formatDate(b.endDate)}` },
    { label: 'Total', render: (b) => formatETB(b.total) }, { label: 'Status', render: (b) => <StatusBadge status={b.status} /> },
  ];
  return (
    <>
      <PageHeader title={`Hello, ${user.name.split(' ')[0]}`} sub="Your trips at a glance." actions={<Link className="btn btn-primary" href="/cars">Find a car</Link>} />
      <div className="stats">
        <Stat label="Upcoming trips" value={upcoming.length} /><Stat label="Completed trips" value={completed.length} /><Stat label="Cancelled or declined" value={cancelled.length} /><Stat label="Spend (held + paid)" value={formatETB(spend)} />
      </div>
      <div className="stack" style={{ marginTop: '2rem' }}>
        <section><h2>Next booking</h2>{next ? <div className="card row between"><div><strong>{car(next.carId)?.make} {car(next.carId)?.model}</strong><div className="muted">{formatDate(next.startDate)} – {formatDate(next.endDate)} · {formatETB(next.total)}</div></div><div className="row"><StatusBadge status={next.status} /><Link className="btn btn-sm" href={`/bookings/${next.id}`}>View</Link></div></div> : <EmptyState title="No upcoming trips" action={<Link className="btn btn-primary" href="/cars">Browse cars</Link>}>When you request a car it will show up here.</EmptyState>}</section>
        <section><h2>Alerts</h2>{alerts.length ? <div className="stack">{alerts.map((a) => <div key={a.id} className="alert alert-info"><Link href={`/bookings/${a.id}`}>{a.text}</Link> <span className="muted small">· {relativeTime(a.at)}</span></div>)}</div> : <p className="muted">Nothing new.</p>}</section>
        <section><h2>All bookings</h2><Table caption="Your bookings" columns={cols} rows={[...bookings].sort((a, b) => b.startDate.localeCompare(a.startDate)).slice(0, 8)} empty={<EmptyState title="You have no bookings yet">Request your first car to see it here.</EmptyState>} /></section>
      </div>
    </>
  );
}
