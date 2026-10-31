'use client';
import Link from 'next/link';
import { useDb } from '@/lib/hooks';
import { getBookings, getCars, getUsers } from '@/lib/db';
import { useSession } from '@/components/Providers';
import { MonthlyChart } from '@/components/ChartsLazy';
import BookingActions from '@/components/BookingActions';
import { PageHeader, Stat, Table, StatusBadge, EmptyState, Loading } from '@/components/ui';
import { monthlySeries, utilization, COMPLETED_RENTAL_STATUSES } from '@/lib/analytics';
import { formatETB, formatDate } from '@/lib/format';

export default function OwnerHome() {
  const { user } = useSession();
  const { ready, data } = useDb(() => ({ cars: getCars().filter((c) => c.ownerId === user?.id), bookings: getBookings().filter((b) => b.ownerId === user?.id), users: getUsers() }), [user?.id]);
  if (!ready) return <Loading />;
  const { cars, bookings, users } = data; const pending = bookings.filter((b) => b.status === 'requested'); const rentalValue = bookings.filter((b) => COMPLETED_RENTAL_STATUSES.includes(b.status)).reduce((s, b) => s + b.subtotal, 0);
  const series = monthlySeries(bookings, (b) => b.subtotal, (b) => COMPLETED_RENTAL_STATUSES.includes(b.status));
  const name = (id) => users.find((u) => u.id === id)?.name || 'Unknown';
  return (
    <>
      <PageHeader title="Owner overview" actions={<Link className="btn btn-primary" href="/owner/cars/new">Add a car</Link>} />
      <div className="stats">
        <Stat label="Approved cars" value={cars.filter((c) => c.status === 'approved').length} hint={`${cars.length} total listings`} /><Stat label="Pending requests" value={pending.length} /><Stat label="Confirmed rentals" value={bookings.filter((b) => ['confirmed', 'in_progress'].includes(b.status)).length} /><Stat label="Total earnings" value={formatETB(rentalValue)} hint="Completed trips, before service fee" />
      </div>
      <section style={{ marginTop: '2rem' }}><h2>Requests waiting for you</h2>
        <Table caption="Pending booking requests" rows={pending} columns={[{ label: 'Renter', render: (b) => name(b.renterId) }, { label: 'Car', render: (b) => { const c = cars.find((x) => x.id === b.carId); return c ? `${c.make} ${c.model}` : '—'; } }, { label: 'Dates', render: (b) => `${formatDate(b.startDate)} – ${formatDate(b.endDate)}` }, { label: 'You earn', render: (b) => formatETB(b.subtotal) }, { label: 'Actions', render: (b) => <BookingActions booking={b} user={user} /> }]} empty={<EmptyState title="No pending requests">New requests for your cars will appear here.</EmptyState>} /></section>
      <section style={{ marginTop: '2rem' }}><h2>Earnings by month</h2><div className="card"><MonthlyChart data={series} unit="ETB " label="Earnings" /></div></section>
      <section style={{ marginTop: '2rem' }}><h2>Utilization, last 30 days</h2>
        <Table caption="Utilization per car" rows={cars} columns={[{ label: 'Car', render: (c) => <Link href={`/owner/cars/${c.id}/bookings`}>{c.make} {c.model}</Link> }, { label: 'Status', render: (c) => <StatusBadge status={c.status} /> }, { label: 'Days booked', render: (c) => `${utilization(c.id, bookings)}%` }]} empty={<EmptyState title="You haven’t listed a car yet" action={<Link className="btn btn-primary" href="/owner/cars/new">Add your first car</Link>}>Listings are reviewed by an admin before they go live.</EmptyState>} /></section>
    </>
  );
}
