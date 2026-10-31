'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useDb } from '@/lib/hooks';
import { getDispute, getBooking, getUsers } from '@/lib/db';
import { resolveDispute } from '@/lib/actions';
import { useToast } from '@/components/Providers';
import { PageHeader, StatusBadge, EmptyState, Loading, Field, Alert } from '@/components/ui';
import { formatDateTime, formatDate } from '@/lib/format';

export default function AdminDispute() {
  const { id } = useParams(); const toast = useToast(); const [notes, setNotes] = useState(''); const [err, setErr] = useState('');
  const { ready, data } = useDb(() => { const d = getDispute(id); return { d, b: d && getBooking(d.bookingId), u: getUsers() }; }, [id]);
  if (!ready) return <Loading />;
  const { d, b, u } = data; if (!d) return <EmptyState title="Dispute not found" action={<Link className="btn" href="/admin/disputes">All disputes</Link>}>It may have been removed.</EmptyState>;
  const who = (x) => u.find((y) => y.id === x)?.name || 'Unknown';
  const submit = (e) => { e.preventDefault(); const r = resolveDispute(d.id, notes); if (r.ok) toast('Dispute resolved and recorded.'); else { setErr(r.error); toast(r.error, 'error'); } };
  return (
    <div className="stack" style={{ maxWidth: 780 }}>
      <PageHeader title={d.reason} actions={<StatusBadge status={d.status} />} sub={`Booking ${b?.id.replace('bk_', '#') || '?'}${b ? ` · ${formatDate(b.startDate)} – ${formatDate(b.endDate)}` : ''}`} />
      <section className="card stack"><p style={{ margin: 0 }}>{d.description}</p><p className="muted small" style={{ margin: 0 }}>Opened by {who(d.openedBy)} on {formatDateTime(d.createdAt)}. Renter: {b && who(b.renterId)} · Owner: {b && who(b.ownerId)}</p>
        {(d.replies || []).map((r, i) => <p key={i} className="small" style={{ margin: 0 }}><strong>{who(r.by)}:</strong> {r.message}</p>)}</section>
      {d.status === 'resolved' ? <Alert type="ok">Resolved by {who(d.resolvedBy)} on {formatDateTime(d.resolvedAt)}. Notes: {d.resolutionNotes}</Alert> : (
        <form className="card stack" onSubmit={submit} noValidate><h2>Resolve dispute</h2><Field id="n" label="Resolution notes" error={err} hint="Explain the decision (at least 10 characters)."><textarea id="n" className="textarea" value={notes} onChange={(e) => setNotes(e.target.value)} /></Field><div><button className="btn btn-primary" type="submit">Resolve and record notes</button></div></form>)}
      <Link href="/admin/disputes">← All disputes</Link>
    </div>
  );
}
