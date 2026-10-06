import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';

export default async function OrdersPage() {
  const session = await getSession();

  if (!session) {
    redirect('/signin?next=/orders');
  }

  // Scoped strictly to the session ID (e.g., db.orders.findMany({ where: { userId: session.userId } }))
  const orders = [
    { id: 'ord_101', item: 'Doro Wat', userId: session.userId, status: 'Preparing' },
  ];

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold">Your Orders</h1>
      <p className="text-sm text-gray-500">Account ID: {session.userId}</p>
      <ul className="mt-4 space-y-2">
        {orders.map((o) => (
          <li key={o.id} className="border p-3 rounded">
            Order #{o.id} — {o.item} ({o.status})
          </li>
        ))}
      </ul>
    </div>
  );
}