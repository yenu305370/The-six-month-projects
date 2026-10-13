import { getSession } from '@/lib/auth';
import { listAllOrders } from '@/lib/db/orders';
import { redirect } from 'next/navigation';
import RestaurantDeliveryPortal from '@/components/RestaurantDeliveryPortal';
import { dishes } from '@/lib/data';

export const metadata = {
  title: 'Kitchen Dashboard',
  description: 'Staff order management dashboard.',
};

export default async function KitchenPage() {
  const session = await getSession();
  if (!session) redirect('/signin?next=/kitchen');

  if (session.role !== 'staff') redirect('/orders');

  const orders = (await listAllOrders()).filter(
    (order) => !['CANCELLED', 'DELIVERED'].includes(order.status)
  );

  return (
    <main className="mx-auto max-w-7xl space-y-5 p-5 md:p-10">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900">Kitchen & Delivery Operations</h1>
        <p className="mt-2 text-sm text-slate-500">Active orders, newest first.</p>
      </div>
      <RestaurantDeliveryPortal initialOrders={orders} initialDishes={dishes} />
    </main>
  );
}
