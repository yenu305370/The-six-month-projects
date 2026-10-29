'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import CarGallery from './CarGallery';
import Calendar from './Calendar';
import CarMap from './CarMap';
import { Loading, EmptyState, Alert, StatusBadge } from './ui';
import { useSession } from './Providers';
import { useDb } from '@/lib/hooks';
import { getCar, getUser, getUsers, getReviews, getBookings, isPubliclyVisible, ratingFor } from '@/lib/db';
import { quoteBooking } from '@/lib/actions';
import { hasRole } from '@/lib/auth';
import { KEYS, writeSession } from '@/lib/storage';
import { formatETB, formatDate, todayISO } from '@/lib/format';
import { ACTIVE, enumerateDates } from '@/lib/booking';

export default function CarDetail({ id, initialFrom = '', initialTo = '' }) {
  const { user } = useSession(); const router = useRouter();
  const { ready, data } = useDb(() => ({ car: getCar(id), users: getUsers(), reviews: getReviews().filter((r) => r.carId === id), bookings: getBookings().filter((b) => b.carId === id) }), [id]);
  const [start, setStart] = useState(initialFrom); const [end, setEnd] = useState(initialTo); const [err, setErr] = useState('');
  useEffect(() => setErr(''), [start, end]);
  if (!ready) return <div className="container page"><Loading /></div>;
  const { car, users, reviews, bookings } = data;
  const visible = car && isPubliclyVisible(car, users);
  const privileged = car && user && (user.id === car.ownerId || hasRole(user, 'admin'));
  if (!car || (!visible && !privileged)) return <div className="container page"><EmptyState title="This car isn’t available" action={<Link className="btn btn-primary" href="/cars">Browse other cars</Link>}>It may have been removed, deactivated or not yet approved.</EmptyState></div>;
  const owner = users.find((u) => u.id === car.ownerId); const rating = ratingFor(car.id, reviews);
  const booked = bookings.filter((b) => ACTIVE.includes(b.status)).flatMap((b) => enumerateDates(b.startDate, b.endDate));
  const q = start && end ? quoteBooking(car.id, start, end) : null;
  const own = user?.id === car.ownerId;
  const proceed = () => {
    if (!start || !end) return setErr('Choose pick-up and return dates.');
    if (!q?.ok) return setErr(q?.error || 'Check your dates.');
    if (!user) return router.push(`/signin?next=${encodeURIComponent(`/cars/${car.id}?from=${start}&to=${end}`)}`);
    if (!hasRole(user, 'renter')) return setErr('Only renter accounts can book. Sign in with a renter account.');
    if (own) return setErr('You cannot book your own listing.');
    writeSession(KEYS.draft, { carId: car.id, startDate: start, endDate: end, savedAt: new Date().toISOString() });
    router.push('/checkout');
  };
  const photos = car.photos?.length ? car.photos : ['/cars/car-02.jpg'];
  return (
    <div className="container page">
      {!visible && <Alert type="warn">Preview: this listing is <StatusBadge status={car.status} /> and is not shown publicly.</Alert>}
      <p className="small"><Link href="/cars">← All cars</Link></p>
      <div className="detail">
        <div className="stack">
          <div className="car-detail-intro">
            <CarGallery photos={photos} sidePhotos={car.sidePhotos || []} interiorPhotos={car.interiorPhotos || []} title={`${car.year} ${car.make} ${car.model}`} />
            <div className="car-detail-heading">
              <div>
                <p className="eyebrow">Available in {car.city}</p>
                <h1>{car.year} {car.make} {car.model}</h1>
                <p className="muted car-location"><span aria-hidden="true">⌖</span> {car.neighbourhood}, {car.city}</p>
              </div>
              {rating && <div className="rating-pill" aria-label={`Rated ${rating.avg.toFixed(1)} out of 5 from ${rating.count} reviews`}><span aria-hidden="true">★</span><strong>{rating.avg.toFixed(1)}</strong><span className="muted">({rating.count})</span></div>}
            </div>
          </div>
          <dl className="specs"><div><dt>Transmission</dt><dd>{car.transmission}</dd></div><div><dt>Seats</dt><dd>{car.seats}</dd></div><div><dt>Year</dt><dd>{car.year}</dd></div><div><dt>Owner</dt><dd>{owner?.name || 'Unknown'}</dd></div></dl>
          <div><h2>About this car</h2><p>{car.description}</p></div>
          <div><h2>Availability</h2><Calendar blocked={car.unavailableDates || []} booked={booked} /></div>
          <div>
            <h2>Location</h2>
          <p className="muted">Seeded sample coordinates for {car.neighbourhood}. The exact pick-up point is agreed with the owner.</p>
            <CarMap center={[car.latitude, car.longitude]} markers={[{ lat: car.latitude, lng: car.longitude, title: `${car.make} ${car.model}` }]} label={`Map of ${car.neighbourhood}`} />
            <p className="small muted" style={{ marginTop: '.5rem' }}>If the map doesn’t load: {car.neighbourhood}, {car.city} (≈ {car.latitude.toFixed(3)}, {car.longitude.toFixed(3)}). Map tiles come from OpenStreetMap.</p>
          </div>
          <div>
            <h2>Reviews</h2>
            {reviews.length === 0 ? <EmptyState title="No reviews yet">Reviews appear here after renters complete a trip.</EmptyState> :
              <div className="stack">{reviews.map((r) => (<div key={r.id} className="card flat"><strong>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</strong> <span className="muted small">{formatDate(r.createdAt.slice(0, 10))}</span><p style={{ margin: '.4rem 0 0' }}>{r.comment}</p>{r.ownerReply && <p className="small" style={{ margin: '.5rem 0 0', paddingLeft: '.75rem', borderLeft: '3px solid var(--saffron)' }}><strong>Owner reply:</strong> {r.ownerReply}</p>}</div>))}</div>}
          </div>
        </div>
        <aside className="card sticky panel-l" aria-label="Book this car">
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: 800 }}>{formatETB(car.pricePerDay)}<span className="muted small" style={{ fontWeight: 500 }}> / day</span></div>
          <div className="stack">
            <div className="field"><label htmlFor="s">Pick-up date</label><input id="s" type="date" className="input" min={todayISO()} value={start} onChange={(e) => setStart(e.target.value)} /></div>
            <div className="field"><label htmlFor="e">Return date</label><input id="e" type="date" className="input" min={start || todayISO()} value={end} onChange={(e) => setEnd(e.target.value)} /></div>
          </div>
          {q?.ok && <div className="quote" aria-live="polite"><div><span>{formatETB(car.pricePerDay)} × {q.data.days} {q.data.days === 1 ? 'day' : 'days'}</span><span>{formatETB(q.data.subtotal)}</span></div><div><span>Service fee (10%)</span><span>{formatETB(q.data.fee)}</span></div><div className="total"><span>Total</span><span>{formatETB(q.data.total)}</span></div></div>}
          {q && !q.ok && <div style={{ marginTop: '1rem' }}><Alert type="error">{q.error}</Alert></div>}
          {err && <div style={{ marginTop: '1rem' }}><Alert type="error">{err}</Alert></div>}
          <button className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} onClick={proceed} disabled={own}>{user ? 'Continue to checkout' : 'Sign in to book'}</button>
          {own && <p className="small muted" style={{ marginTop: '.5rem' }}>This is your own listing.</p>}
          <p className="small muted" style={{ marginTop: '.75rem' }}>You won’t be charged. Payments are not processed here.</p>
        </aside>
      </div>
    </div>
  );
}
