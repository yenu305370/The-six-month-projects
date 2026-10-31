'use client';
import Link from 'next/link';
import { useDb } from '@/lib/hooks';
import { getUsers } from '@/lib/db';
import { setUserStatus } from '@/lib/actions';
import { useToast } from '@/components/Providers';
import { PageHeader, Table, StatusBadge, Loading } from '@/components/ui';
import { formatDate } from '@/lib/format';

export default function AdminUsers() {
  const toast = useToast(); const { ready, data } = useDb(() => getUsers(), []);
  if (!ready) return <Loading />;
  const toggle = (u) => { const r = setUserStatus(u.id, u.status === 'active' ? 'suspended' : 'active'); toast(r.ok ? (u.status === 'active' ? 'User suspended.' : 'User reinstated.') : r.error, r.ok ? 'ok' : 'error'); };
  return (<><PageHeader title="Users" /><Table caption="Users" rows={data} columns={[{ label: 'Name', render: (u) => <Link href={`/admin/users/${u.id}`}>{u.name}</Link> }, { label: 'Email', key: 'email' }, { label: 'Roles', render: (u) => u.roles.join(', ') }, { label: 'Joined', render: (u) => formatDate(u.createdAt.slice(0, 10)) }, { label: 'Status', render: (u) => <StatusBadge status={u.status} /> }, { label: 'Action', render: (u) => u.roles.includes('admin') ? <span className="muted small">Protected</span> : <button className="btn btn-sm btn-ghost" onClick={() => toggle(u)}>{u.status === 'active' ? 'Suspend' : 'Reinstate'}</button> }]} /></>);
}
