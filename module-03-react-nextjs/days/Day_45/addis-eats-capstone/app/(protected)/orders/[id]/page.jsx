import { requireAuth } from '@/lib/auth';
import { activeOrders } from '@/lib/data';
import OrderStatus from './OrderStatus';
import DeliveryTruck from '@/components/DeliveryTruck';
import DeliveryMap from '@/components/DeliveryMap';
import { redirect, notFound } from 'next/navigation';

export async function generateMetadata({ params }) {
  const { id } = await params;
  return { title: `Order ${id} | Addis Eats` };
}

export default async function OrderDetailPage({ params }) {
  const { id } = await params;

  let session;
  try {
    session = await requireAuth();
  } catch {
    redirect(`/signin?next=/orders/${id}`);
  }

  // String comparison prevents false 404s if activeOrders stores numbers
  const order = activeOrders.find((o) => String(o.id) === String(id));
  if (!order) notFound();

  // Ensure user match or staff role
  if (String(order.userId) !== String(session.id) && session.role !== 'staff') {
    redirect('/orders');
  }

  return (
    <main className="max-w-4xl mx-auto p-6 md:p-10 space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900">
        Tracking Order {order.id}
      </h1>
      <OrderStatus initialStatus={order.status} orderId={order.id} />
      <DeliveryTruck status={order.status} />
      <DeliveryMap />
    </main>
  );
}