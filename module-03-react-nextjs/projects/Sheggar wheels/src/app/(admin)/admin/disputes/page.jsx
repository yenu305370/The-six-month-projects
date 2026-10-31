'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useDb } from '@/lib/hooks';
import { getDisputes, getUsers } from '@/lib/db';
import { PageHeader, Table, StatusBadge, Loading, EmptyState } from '@/components/ui';
import { formatDateTime } from '@/lib/format';

export default function AdminDisputes() {
  const [s, setS] = useState('open'); const { ready, data } = useDb(() => ({ d: getDisputes(), u: getUsers() }), []);
  if (!ready) return <Loading />;
  const rows = data.d.filter((d) => !s || d.status === s);
  return (
    <>
      <PageHeader title="Disputes" />
      <div className="field" style={{ maxWidth: 240, marginBottom: '1rem' }}><label htmlFor="s">Status</label><select id="s" className="select" value={s} onChange={(e) => setS(e.target.value)}><option value="">All</option><option value="open">Open</option><option value="resolved">Resolved</option></select></div>
      <Table caption="Disputes" rows={rows} columns={[{ label: 'Reason', render: (d) => <Link href={`/admin/disputes/${d.id}`}>{d.reason}</Link> }, { label: 'Opened by', render: (d) => data.u.find((u) => u.id === d.openedBy)?.name || '—' }, { label: 'Opened', render: (d) => formatDateTime(d.createdAt) }, { label: 'Status', render: (d) => <StatusBadge status={d.status} /> }]} empty={<EmptyState title="No disputes to review">Nothing matches this filter.</EmptyState>} />
    </>
  );
}
