import Link from 'next/link';
import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { listOrdersForUser } from '@/lib/db/orders';
import OrderTable from './OrderTable';

export const metadata = {
  title: 'My Orders',
  description: 'View your Addis Eats order history and track active deliveries.',
};

export default async function OrdersPage({ searchParams }) {
  const session = await getSession();
  if (!session) redirect('/signin?next=/orders');

  const [userOrders, query] = await Promise.all([
    listOrdersForUser(session.id),
    searchParams,
  ]);

  return (
    <main className="mx-auto max-w-6xl space-y-6 p-6 md:p-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-orange-100 pb-5">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.2em] text-orange-700">Your Addis Eats account</p>
          <h1 className="mt-2 text-3xl font-black text-slate-900">My Orders</h1>
          <p className="mt-1 text-sm text-slate-500">Welcome back, {session.name}. View your order history and follow deliveries.</p>
        </div>
        <Link href="/menu" className="rounded-xl bg-orange-600 px-4 py-3 text-sm font-bold text-white hover:bg-orange-700">Explore the menu</Link>
      </div>
      <OrderTable orders={userOrders} searchParams={query} basePath="/orders" />
    </main>
  );
}
