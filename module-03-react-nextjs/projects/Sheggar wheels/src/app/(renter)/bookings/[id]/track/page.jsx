'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useDb } from '@/lib/hooks';
import { getBooking, getCar } from '@/lib/db';
import { useSession } from '@/components/Providers';
import CarMap from '@/components/CarMap';
import { EmptyState, Loading, PageHeader } from '@/components/ui';

export default function Track() {
  const { id } = useParams(); const { user } = useSession(); const [step, setStep] = useState(0); const [play, setPlay] = useState(true);
  const { ready, data } = useDb(() => { const booking = getBooking(id); return { booking, car: booking && getCar(booking.carId) }; }, [id]);
  const canTrack = ready && data?.booking?.status === 'in_progress' && !!data.car && data.booking.renterId === user?.id;
  useEffect(() => {
    if (!play || !canTrack) return undefined;
    const timer = window.setInterval(() => setStep((current) => (current + 1) % 8), 2000);
    return () => window.clearInterval(timer);
  }, [play, canTrack]);
  if (!ready) return <Loading />;
  const { booking, car } = data;
  if (!booking || booking.renterId !== user?.id) return <EmptyState title="Not yours" action={<Link className="btn" href="/bookings">My bookings</Link>}>You can track only your own bookings.</EmptyState>;
  if (booking.status !== 'in_progress' || !car) return <EmptyState title="Tracking isn’t available" action={<Link className="btn" href={`/bookings/${booking.id}`}>Back to booking</Link>}>Simulated tracking is shown only while a rental is in progress.</EmptyState>;
  const points = Array.from({ length: 8 }, (_, index) => { const angle = (index / 8) * Math.PI * 2; return { lat: car.latitude + Math.sin(angle) * 0.012, lng: car.longitude + (Math.cos(angle) - 1) * 0.012 }; });
  const point = points[step];
  return <div className="stack"><PageHeader title="Trip tracking" sub={`${car.make} ${car.model}`} actions={<span className="sim-tag">Simulation</span>} /><p className="muted">This marker moves between sample points on a loop. It is not GPS and does not show a real vehicle.</p><CarMap center={[point.lat, point.lng]} markers={[{ lat: point.lat, lng: point.lng, title: 'Simulated position', color: '#B8402A' }]} zoom={14} label="Simulated trip map" /><div className="row"><button type="button" className="btn" onClick={() => setPlay((playing) => !playing)}>{play ? 'Pause simulation' : 'Resume simulation'}</button><span className="muted" role="status">Sample point {step + 1} of 8 near {car.neighbourhood}</span><Link className="btn btn-ghost" href={`/bookings/${booking.id}`}>Back to booking</Link></div></div>;
}
