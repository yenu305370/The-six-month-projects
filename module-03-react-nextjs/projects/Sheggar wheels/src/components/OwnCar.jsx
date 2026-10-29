'use client';
import Link from 'next/link';
import { useDb } from '@/lib/hooks';
import { getCar } from '@/lib/db';
import { useSession } from './Providers';
import { EmptyState, Loading } from './ui';

/** Ownership guard for /owner/cars/[id]/*. Children receive the car. */
export default function OwnCar({ id, children }) {
  const { user } = useSession(); const { ready, data: car } = useDb(() => getCar(id), [id]);
  if (!ready) return <Loading />;
  if (!car) return <EmptyState title="Car not found" action={<Link className="btn" href="/owner/cars">Back to my cars</Link>}>That listing does not exist in your saved data.</EmptyState>;
  if (car.ownerId !== user?.id) return <EmptyState title="Not yours" action={<Link className="btn" href="/owner/cars">Back to my cars</Link>}>You can manage only listings you own.</EmptyState>;
  return children(car);
}
