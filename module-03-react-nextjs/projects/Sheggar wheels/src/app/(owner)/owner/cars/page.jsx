'use client';
import Link from 'next/link';
import { useDb } from '@/lib/hooks';
import { getCars } from '@/lib/db';
import { setListingActive } from '@/lib/actions';
import { useSession, useToast } from '@/components/Providers';
import { PageHeader, Table, StatusBadge, EmptyState, Loading } from '@/components/ui';
import { formatETB } from '@/lib/format';

export default function OwnerCars() {
  const { user } = useSession(); const toast = useToast();
  const { ready, data } = useDb(() => getCars().filter((c) => c.ownerId === user?.id), [user?.id]);
  if (!ready) return <Loading />;
  const toggle = (c) => { const r = setListingActive(c.id, c.status === 'inactive'); toast(r.ok ? (c.status === 'inactive' ? 'Listing reactivated.' : 'Listing deactivated.') : r.error, r.ok ? 'ok' : 'error'); };
  return (
    <>
      <PageHeader title="My cars" actions={<Link className="btn btn-primary" href="/owner/cars/new">Add a car</Link>} />
      <Table caption="Your car listings" rows={data} columns={[
        { label: 'Car', render: (c) => <strong>{c.year} {c.make} {c.model}</strong> }, { label: 'Area', key: 'neighbourhood' }, { label: 'Price/day', render: (c) => formatETB(c.pricePerDay) }, { label: 'Status', render: (c) => <StatusBadge status={c.status} /> },
        { label: 'Manage', render: (c) => <div className="row"><Link className="btn btn-sm btn-ghost" href={`/owner/cars/${c.id}/edit`}>Edit</Link><Link className="btn btn-sm btn-ghost" href={`/owner/cars/${c.id}/availability`}>Availability</Link><Link className="btn btn-sm btn-ghost" href={`/owner/cars/${c.id}/bookings`}>Requests</Link>{['approved', 'pending', 'inactive'].includes(c.status) && <button className="btn btn-sm" onClick={() => toggle(c)}>{c.status === 'inactive' ? 'Reactivate' : 'Deactivate'}</button>}</div> },
      ]} empty={<EmptyState title="You have no listings" action={<Link className="btn btn-primary" href="/owner/cars/new">Add a car</Link>}>Create a listing and an admin will review it.</EmptyState>} />
    </>
  );
}
