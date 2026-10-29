'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { KEYS, readSession } from '@/lib/storage';
import { getCar } from '@/lib/db';
import { quoteBooking, requestBooking } from '@/lib/actions';
import { useToast } from '@/components/Providers';
import { EmptyState, Alert, PageHeader, Loading } from '@/components/ui';
import { formatETB, formatDate } from '@/lib/format';

export default function Checkout() {
  const router = useRouter(); const toast = useToast();
  const [draft, setDraft] = useState(undefined); const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  useEffect(() => setDraft(readSession(KEYS.draft, null)), []);
  if (draft === undefined) return <Loading />;
  const car = draft && getCar(draft.carId); const quote = draft && car ? quoteBooking(draft.carId, draft.startDate, draft.endDate) : null;
  if (!draft || !car) return <EmptyState title="Nothing to check out" action={<Link className="btn btn-primary" href="/cars">Browse cars</Link>}>Choose a car and dates first.</EmptyState>;
  const pay = () => {
    setBusy(true); setError('');
    const result = requestBooking({ carId: draft.carId, startDate: draft.startDate, endDate: draft.endDate });
    if (!result.ok) { setError(result.error); setBusy(false); toast(result.error, 'error'); return; }
    toast('Booking requested. Payment is held until the owner decides.');
    router.push(`/bookings/${result.data.id}?created=1`);
  };
  return (
    <div style={{ maxWidth: 720 }}>
      <PageHeader title="Review and pay" sub="No real payment is made." />
      <div className="card stack">
        <h2>{car.year} {car.make} {car.model}</h2>
        <p className="muted">{formatDate(draft.startDate)} – {formatDate(draft.endDate)} · {car.neighbourhood}</p>
        {quote?.ok ? <div className="quote"><div><span>{formatETB(car.pricePerDay)} × {quote.data.days} days</span><span>{formatETB(quote.data.subtotal)}</span></div><div><span>Service fee (10%)</span><span>{formatETB(quote.data.fee)}</span></div><div className="total"><span>Total</span><span>{formatETB(quote.data.total)}</span></div></div> : <Alert type="error">{quote?.error} <Link href={`/cars/${car.id}`}>Change dates</Link></Alert>}
        <div className="card flat" style={{ background: 'var(--saffron-soft)' }}><strong>TeleBirr (mock)</strong><p className="small" style={{ margin: '.3rem 0 0' }}>This is a simulation. Never enter payment credentials. Completing this step creates only a sample transaction reference.</p></div>
        {error && <Alert type="error">{error}</Alert>}
        <div className="row"><button className="btn btn-primary" disabled={!quote?.ok || busy} onClick={pay}>Complete payment</button><Link className="btn btn-ghost" href={`/cars/${car.id}`}>Back to car</Link></div>
      </div>
    </div>
  );
}
