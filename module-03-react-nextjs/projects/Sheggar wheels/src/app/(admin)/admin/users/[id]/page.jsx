'use client';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useDb } from '@/lib/hooks';
import { getUser, getCars, getBookings } from '@/lib/db';
import { setUserStatus } from '@/lib/actions';
import { useToast } from '@/components/Providers';
import { PageHeader, StatusBadge, EmptyState, Loading, Stat } from '@/components/ui';
import { formatDateTime } from '@/lib/format';

export default function AdminUser() {
  const { id } = useParams(); const toast = useToast();
  const { ready, data } = useDb(() => ({ u: getUser(id), cars: getCars().filter((c) => c.ownerId === id), b: getBookings().filter((b) => b.renterId === id) }), [id]);
  if (!ready) return <Loading />;
  const { u } = data; if (!u) return <EmptyState title="User not found" action={<Link className="btn" href="/admin/users">All users</Link>}>It may have been removed.</EmptyState>;
  const toggle = () => { const r = setUserStatus(u.id, u.status === 'active' ? 'suspended' : 'active'); toast(r.ok ? 'Status updated.' : r.error, r.ok ? 'ok' : 'error'); };
  return (
    <div className="stack">
      <PageHeader title={u.name} sub={u.email} actions={<><StatusBadge status={u.status} />{!u.roles.includes('admin') && <button className="btn btn-sm" onClick={toggle}>{u.status === 'active' ? 'Suspend account' : 'Reinstate account'}</button>}</>} />
      <div className="stats"><Stat label="Roles" value={u.roles.join(' + ')} /><Stat label="Cars listed" value={data.cars.length} /><Stat label="Bookings as renter" value={data.b.length} /></div>
      <p className="muted">Phone {u.phone} · Joined {formatDateTime(u.createdAt)}. Suspended users cannot take any action, and their listings are hidden from the public catalogue.</p>
      <Link href="/admin/users">← All users</Link>
    </div>
  );
}
