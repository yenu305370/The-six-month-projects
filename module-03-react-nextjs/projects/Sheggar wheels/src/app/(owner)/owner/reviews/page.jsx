'use client';
import { useState } from 'react';
import { useDb } from '@/lib/hooks';
import { getReviews, getCars, getUsers } from '@/lib/db';
import { replyToReview } from '@/lib/actions';
import { useSession, useToast } from '@/components/Providers';
import { PageHeader, EmptyState, Loading } from '@/components/ui';
import { formatDate } from '@/lib/format';

function Reply({ review }) {
  const toast = useToast(); const [text, setText] = useState('');
  if (review.ownerReply) return <p className="small" style={{ paddingLeft: '.75rem', borderLeft: '3px solid var(--saffron)' }}><strong>Your reply:</strong> {review.ownerReply}</p>;
  const send = (e) => { e.preventDefault(); const r = replyToReview(review.id, text); toast(r.ok ? 'Reply posted.' : r.error, r.ok ? 'ok' : 'error'); };
  return (<form className="row" onSubmit={send}><label className="sr-only" htmlFor={`r-${review.id}`}>Reply to review</label><input id={`r-${review.id}`} className="input" style={{ flex: 1, minWidth: 200 }} value={text} onChange={(e) => setText(e.target.value)} placeholder="Write a public reply" /><button className="btn btn-sm" type="submit">Reply</button></form>);
}
export default function OwnerReviews() {
  const { user } = useSession();
  const { ready, data } = useDb(() => ({ r: getReviews().filter((x) => x.ownerId === user?.id), c: getCars(), u: getUsers() }), [user?.id]);
  if (!ready) return <Loading />;
  return (
    <>
      <PageHeader title="Reviews" sub="What renters said about your cars." />
      {data.r.length === 0 ? <EmptyState title="No reviews yet">Reviews appear after renters complete a trip.</EmptyState> :
        <div className="stack">{data.r.map((r) => { const c = data.c.find((x) => x.id === r.carId); return (<article key={r.id} className="card stack"><div><strong>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</strong> <span className="muted small">{c ? `${c.make} ${c.model}` : ''} · {data.u.find((u) => u.id === r.renterId)?.name} · {formatDate(r.createdAt.slice(0, 10))}</span></div><p style={{ margin: 0 }}>{r.comment}</p><Reply review={r} /></article>); })}</div>}
    </>
  );
}
