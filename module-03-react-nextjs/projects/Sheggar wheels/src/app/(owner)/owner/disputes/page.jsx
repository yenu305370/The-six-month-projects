'use client';
import { useState } from 'react';
import { useDb } from '@/lib/hooks';
import { getDisputes, getBookings, getUsers } from '@/lib/db';
import { replyToDispute, canViewDispute } from '@/lib/actions';
import { useSession, useToast } from '@/components/Providers';
import { PageHeader, EmptyState, Loading, StatusBadge } from '@/components/ui';
import { formatDateTime } from '@/lib/format';

function Reply({ d }) {
  const toast = useToast(); const [m, setM] = useState('');
  if (d.status !== 'open') return null;
  return (<form className="row" onSubmit={(e) => { e.preventDefault(); const r = replyToDispute(d.id, m); toast(r.ok ? 'Reply added.' : r.error, r.ok ? 'ok' : 'error'); if (r.ok) setM(''); }}><label className="sr-only" htmlFor={`d-${d.id}`}>Reply to dispute</label><input id={`d-${d.id}`} className="input" style={{ flex: 1, minWidth: 200 }} value={m} onChange={(e) => setM(e.target.value)} placeholder="Add your side of the story" /><button className="btn btn-sm">Reply</button></form>);
}
export default function OwnerDisputes() {
  const { user } = useSession();
  const { ready, data } = useDb(() => ({ d: getDisputes().filter((d) => d.bookingId && getBookings().find((b) => b.id === d.bookingId)?.ownerId === user?.id && canViewDispute(d, user)), u: getUsers() }), [user?.id]);
  if (!ready) return <Loading />;
  const who = (id) => data.u.find((u) => u.id === id)?.name || 'Unknown';
  return (
    <>
      <PageHeader title="Disputes" sub="Issues raised on rentals of your cars. An admin makes the final decision." />
      {data.d.length === 0 ? <EmptyState title="No disputes to review">That’s good news. Issues on your rentals will show up here.</EmptyState> :
        <div className="stack">{data.d.map((d) => (<article key={d.id} className="card stack"><div className="row between"><strong>{d.reason}</strong><StatusBadge status={d.status} /></div><p style={{ margin: 0 }}>{d.description}</p><p className="small muted" style={{ margin: 0 }}>Opened by {who(d.openedBy)} · {formatDateTime(d.createdAt)}</p>{(d.replies || []).map((r, i) => <p key={i} className="small" style={{ margin: 0 }}><strong>{who(r.by)}:</strong> {r.message}</p>)}{d.resolutionNotes && <p className="alert alert-ok" style={{ margin: 0 }}>Resolution: {d.resolutionNotes}</p>}<Reply d={d} /></article>))}</div>}
    </>
  );
}
