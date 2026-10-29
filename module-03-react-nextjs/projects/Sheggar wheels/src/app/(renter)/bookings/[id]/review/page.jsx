'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useDb } from '@/lib/hooks';
import { getBooking, getCar } from '@/lib/db';
import { addReview } from '@/lib/actions';
import { useSession, useToast } from '@/components/Providers';
import { EmptyState, Loading, PageHeader, Alert, Field } from '@/components/ui';

export default function ReviewPage() {
  const { id } = useParams(); const router = useRouter(); const toast = useToast(); const { user } = useSession();
  const [rating, setRating] = useState(0); const [comment, setComment] = useState(''); const [err, setErr] = useState('');
  const { ready, data } = useDb(() => { const b = getBooking(id); return { b, car: b && getCar(b.carId) }; }, [id]);
  if (!ready) return <Loading />;
  const { b, car } = data;
  if (!b || b.renterId !== user?.id) return <EmptyState title="Not yours" action={<Link className="btn" href="/bookings">My bookings</Link>}>You can review only your own completed trips.</EmptyState>;
  if (b.status !== 'completed') return <EmptyState title={b.status === 'reviewed' ? 'Already reviewed' : 'Not ready for a review'} action={<Link className="btn" href={`/bookings/${b.id}`}>Back to booking</Link>}>Reviews open once the owner marks the trip returned, and only once per booking.</EmptyState>;
  const submit = (e) => { e.preventDefault(); const r = addReview({ bookingId: b.id, rating, comment }); if (!r.ok) { setErr(r.error); toast(r.error, 'error'); return; } toast('Review published. Thank you!'); router.push(`/bookings/${b.id}`); };
  return (
    <div style={{ maxWidth: 640 }}>
      <PageHeader title="Review your trip" sub={car ? `${car.make} ${car.model}` : ''} />
      <form className="card stack" onSubmit={submit} noValidate>
        {err && <Alert type="error">{err}</Alert>}
        <fieldset><legend style={{ fontWeight: 600, marginBottom: '.4rem' }}>Rating</legend><div className="rate">{[1, 2, 3, 4, 5].map((n) => <label key={n}><input type="radio" name="rating" value={n} checked={rating === n} onChange={() => setRating(n)} /><span>{n} ★</span></label>)}</div></fieldset>
        <Field id="comment" label="Your comment" hint="10–500 characters."><textarea id="comment" className="textarea" value={comment} onChange={(e) => setComment(e.target.value)} /></Field>
        <div><button className="btn btn-primary" type="submit">Publish review</button></div>
      </form>
    </div>
  );
}
