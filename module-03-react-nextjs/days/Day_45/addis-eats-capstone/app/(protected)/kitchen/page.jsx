import { requireAuth } from '@/lib/auth';
import { activeOrders } from '@/lib/data';
import { redirect } from 'next/navigation';

export const metadata = {
  title: 'Kitchen Dashboard | Addis Eats',
  description: 'Staff order management dashboard.',
};

export default async function KitchenPage() {
  let session;
  try {
    session = await requireAuth();
  } catch {
    redirect('/signin?next=/kitchen');
  }

  if (session.role !== 'staff' && session.role !== 'admin') {
    return (
      <main className="p-8 max-w-xl mx-auto text-center border rounded-2xl bg-white my-12">
        <h1 className="text-xl font-bold text-rose-600 mb-2">Access Denied</h1>
        <p className="text-slate-500 text-xs">You require staff permissions to view this route.</p>
      </main>
    );
  }

  return (
    <main className="max-w-7xl mx-auto p-6 md:p-10">
      <h1 className="text-3xl font-extrabold text-slate-900 mb-2">Kitchen Preparation Queue</h1>
      <p className="text-slate-500 text-xs mb-6">Real-time order queue for kitchen staff.</p>

      <div className="space-y-4">
        {activeOrders.map((order) => (
          <div key={order.id} className="p-4 border rounded-xl bg-white shadow-sm flex justify-between items-center">
            <div>
              <p className="font-bold text-slate-900">{order.id} - {order.customerName}</p>
              <p className="text-xs text-slate-500">{order.items.map((i) => i.name).join(', ')}</p>
            </div>
            <span className="px-3 py-1 bg-amber-100 text-amber-800 text-xs font-bold rounded-full">
              {order.status}
            </span>
          </div>
        ))}
      </div>
    </main>
  );
}