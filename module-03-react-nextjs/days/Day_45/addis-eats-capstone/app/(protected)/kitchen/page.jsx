import { getSession } from '@/lib/auth';
import { listAllOrders } from '@/lib/db/orders';
import { redirect } from 'next/navigation';

export const metadata = {
  title: 'Kitchen Dashboard | Addis Eats',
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
    <main className="max-w-7xl mx-auto p-6 md:p-10">
      <h1 className="text-3xl font-extrabold text-slate-900 mb-2">Kitchen Preparation Queue</h1>
      <p className="text-slate-500 text-xs mb-6">Active orders, newest first.</p>

      <div className="space-y-4">
        {orders.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-orange-200 bg-white p-8 text-center text-sm text-slate-500">
            There are no active orders in the kitchen queue.
          </p>
        ) : (
          orders.map((order) => (
            <div key={order.id} className="flex items-center justify-between rounded-xl border border-orange-100 bg-white p-4 shadow-sm">
              <div>
                <p className="font-bold text-slate-900">{order.id} - {order.customerName}</p>
                <p className="text-xs text-slate-500">{order.items.map((item) => item.name).join(', ')}</p>
              </div>
              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
                {order.status.replaceAll('_', ' ')}
              </span>
            </div>
          ))
        )}
      </div>
    </main>
  );
}