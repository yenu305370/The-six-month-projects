import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { getOrderById } from '@/lib/db/orders';
import { formatDateTime, formatETB, formatOrderStatus } from '@/lib/format';
import MapPanel from './MapPanel';
import TrackStatus from '../../(public)/track/TrackStatus';

export const metadata = {
  title: 'Track your delivery',
  description: 'Follow the status and approximate delivery area for your Addis Eats order.',
  robots: { index: false, follow: false },
};

const NEIGHBORHOOD_COORDINATES = {
  Bole: [8.995, 38.788],
  Kazanchis: [9.013, 38.765],
  Piassa: [9.035, 38.752],
  'Addis Ketema': [9.038, 38.729],
  Arada: [9.035, 38.761],
  Kirkos: [9.005, 38.757],
  'Yeka': [9.035, 38.808],
  'Lideta': [9.018, 38.736],
  'Nifas Silk-Lafto': [8.95, 38.72],
  'Gullele': [9.075, 38.74],
  'Kolfe Keranio': [9.02, 38.69],
};

export default async function TrackOrderPage({ params }) {
  const session = await getSession();
  if (!session || session.role !== 'customer') redirect(`/signin?next=/track`);

  const { id } = await params;
  if (!id || id.length > 50) notFound();
  const order = await getOrderById(id);
  if (!order || String(order.userId) !== session.id) notFound();

  const [latitude, longitude] = NEIGHBORHOOD_COORDINATES[order.neighborhood] ?? [9.02, 38.75];
  const destination = { latitude, longitude, label: order.neighborhood || 'Addis Ababa' };

  return (
    <main className="mx-auto max-w-5xl space-y-6 p-5 sm:p-6 md:p-10">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-orange-100 pb-5">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.18em] text-orange-700">Addis Eats · Delivery tracking</p>
          <h1 className="mt-2 text-3xl font-black text-slate-900">Order {order.id}</h1>
          <p className="mt-1 text-sm text-slate-600">Placed {formatDateTime(order.createdAt)}</p>
        </div>
        <Link href={`/orders/${encodeURIComponent(order.id)}`} className="rounded-xl border border-orange-200 px-4 py-3 text-sm font-bold text-orange-800 hover:bg-orange-50">Order details</Link>
      </header>

      <section className="grid gap-4 sm:grid-cols-2">
        <article className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Current status</p>
          <p className="mt-2 text-xl font-black text-slate-900">{formatOrderStatus(order.status)}</p>
          <p className="mt-1 text-sm text-slate-600">Status updates automatically while this page is open.</p>
        </article>
        <article className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Delivery destination</p>
          <p className="mt-2 text-xl font-black text-slate-900">{order.neighborhood || 'Addis Ababa'}</p>
          <p className="mt-1 text-sm text-slate-600">{order.deliveryAddress || 'Neighborhood delivery area'}</p>
          <p className="mt-2 text-sm font-bold text-orange-800">Order total: {formatETB(Number(order.total) || 0)}</p>
        </article>
      </section>

      <TrackStatus orderId={order.id} initialStatus={order.status} />
      <MapPanel destination={destination} />
    </main>
  );
}

