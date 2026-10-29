'use client';
import { useState } from 'react';
import { useDb } from '@/lib/hooks';
import { getCars, getUsers } from '@/lib/db';
import { moderateListing } from '@/lib/actions';
import { useToast } from '@/components/Providers';
import { PageHeader, Table, StatusBadge, EmptyState, Loading } from '@/components/ui';
import { formatETB } from '@/lib/format';

export default function AdminListings() {
  const toast = useToast(); const [f, setF] = useState('pending');
  const { ready, data } = useDb(() => ({ c: getCars(), u: getUsers() }), []);
  if (!ready) return <Loading />;
  const rows = data.c.filter((c) => !f || c.status === f);
  const act = (c, d) => { const r = moderateListing(c.id, d); toast(r.ok ? `Listing ${d}.` : r.error, r.ok ? 'ok' : 'error'); };
  return (
    <>
      <PageHeader title="Listings" sub="Approve or reject new listings." />
      <div className="field" style={{ maxWidth: 240, marginBottom: '1rem' }}><label htmlFor="f">Status</label><select id="f" className="select" value={f} onChange={(e) => setF(e.target.value)}><option value="">All</option>{['pending', 'approved', 'rejected', 'inactive', 'draft'].map((s) => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}</select></div>
      <Table caption="Car listings" rows={rows} columns={[{ label: 'Car', render: (c) => <strong>{c.year} {c.make} {c.model}</strong> }, { label: 'Owner', render: (c) => data.u.find((u) => u.id === c.ownerId)?.name || '—' }, { label: 'Area', key: 'neighbourhood' }, { label: 'Price/day', render: (c) => formatETB(c.pricePerDay) }, { label: 'Status', render: (c) => <StatusBadge status={c.status} /> }, { label: 'Moderation', render: (c) => c.status === 'pending' ? <div className="row"><button className="btn btn-sm btn-primary" onClick={() => act(c, 'approved')}>Approve</button><button className="btn btn-sm btn-ghost" onClick={() => act(c, 'rejected')}>Reject</button></div> : <span className="muted small">—</span> }]} empty={<EmptyState title="No listings in this view">Try another status.</EmptyState>} />
    </>
  );
}
