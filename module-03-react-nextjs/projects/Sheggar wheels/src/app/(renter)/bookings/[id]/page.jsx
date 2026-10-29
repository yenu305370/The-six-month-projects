'use client';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import { useDb } from '@/lib/hooks';
import { getBooking, getCar, getUser, getDisputes, getReviews } from '@/lib/db';
import { useSession } from '@/components/Providers';
import { hasRole } from '@/lib/auth';
import { rolesOnBooking, LIFECYCLE } from '@/lib/booking';
import BookingActions from '@/components/BookingActions';
import DisputeForm from '@/components/DisputeForm';
import { PageHeader, StatusBadge, EmptyState, Loading, Alert } from '@/components/ui';
import { formatETB, formatDate, formatDateTime, statusLabel } from '@/lib/format';

export default function BookingDetail() {
  const { id } = useParams(); const sp = useSearchParams(); const { user } = useSession();
  const { ready, data } = useDb(() => { const b = getBooking(id); return { b, car: b && getCar(b.carId), owner: b && getUser(b.ownerId), renter: b && getUser(b.renterId), dispute: getDisputes().find((d) => d.bookingId === id), review: getReviews().find((r) => r.bookingId === id) }; }, [id]);
  if (!ready) return <Loading />;
  const { b, car, owner, renter, dispute, review } = data;
  if (!b) return <EmptyState title="Booking not found" action={<Link className="btn" href="/bookings">My bookings</Link>}>It may have been removed.</EmptyState>;
  const roles = rolesOnBooking(b, user);
  if (!roles.length && !hasRole(user, 'admin')) return <EmptyState title="Not yours" action={<Link className="btn" href="/bookings">My bookings</Link>}>You can view only bookings you are part of.</EmptyState>;
  const idx = LIFECYCLE.indexOf(b.status);
  return (
    <div className="stack">
      {sp.get('created') && <Alert type="ok">Request sent. The owner has been notified (simulated). You can cancel while it is still requested.</Alert>}
      <PageHeader title={`Booking ${b.id.replace('bk_', '#')}`} sub={`${car ? `${car.make} ${car.model}` : 'Removed car'} · ${formatDate(b.startDate)} – ${formatDate(b.endDate)}`} actions={<StatusBadge status={b.status} />} />
      <ol className="timeline" aria-label="Booking progress">{LIFECYCLE.map((s, i) => <li key={s} className={i < idx ? 'past' : i === idx ? 'on' : ''} aria-current={i === idx ? 'step' : undefined}>{statusLabel(s)}</li>)}{idx < 0 && <li className="on" aria-current="step">{statusLabel(b.status)}</li>}</ol>
      <div className="row"><BookingActions booking={b} user={user} small={false} />
        {roles.includes('renter') && b.status === 'completed' && <Link className="btn btn-primary" href={`/bookings/${b.id}/review`}>Leave a review</Link>}
        {roles.includes('renter') && b.status === 'in_progress' && <Link className="btn" href={`/bookings/${b.id}/track`}>Track trip (simulation)</Link>}
        <button className="btn btn-ghost" onClick={() => window.print()}>Print receipt</button></div>
      {b.status === 'in_progress' && !hasRole(user, 'admin') && <DisputeForm bookingId={b.id} />}
      {dispute && <Alert type={dispute.status === 'open' ? 'warn' : 'ok'}>Dispute <StatusBadge status={dispute.status} /> — {dispute.reason}. {dispute.resolutionNotes && <>Resolution: {dispute.resolutionNotes}</>}</Alert>}
      <section className="card" aria-labelledby="rc"><h2 id="rc">Receipt</h2>
        <dl className="specs"><div><dt>Renter</dt><dd>{renter?.name}</dd></div><div><dt>Owner</dt><dd>{owner?.name}</dd></div><div><dt>Days</dt><dd>{b.days}</dd></div><div><dt>Payment</dt><dd><StatusBadge status={b.paymentStatus} /></dd></div><div><dt>Reference (fake)</dt><dd>{b.paymentRef}</dd></div><div><dt>Created</dt><dd>{formatDateTime(b.createdAt)}</dd></div></dl>
        <div className="quote"><div><span>{formatETB(b.pricePerDay)} × {b.days} days</span><span>{formatETB(b.subtotal)}</span></div><div><span>Service fee</span><span>{formatETB(b.fee)}</span></div><div className="total"><span>Total</span><span>{formatETB(b.total)}</span></div></div>
        <p className="small muted">Price was fixed at booking time. This receipt is not a tax document.</p></section>
      {review && <section className="card"><h2>Review</h2><p><strong>{'★'.repeat(review.rating)}</strong> {review.comment}</p>{review.ownerReply && <p className="muted">Owner: {review.ownerReply}</p>}</section>}
    </div>
  );
}
