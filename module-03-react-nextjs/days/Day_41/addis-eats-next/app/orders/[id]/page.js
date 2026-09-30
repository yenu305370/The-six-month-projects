// app/orders/[id]/page.js
import OrderTracker from './OrderTracker';
import { notFound } from 'next/navigation';

async function getOrder(id) {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  try {
    const res = await fetch(`${baseUrl}/api/orders/${id}`, {
      cache: 'no-store', // Ensures server always requests current state
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export default async function OrderStatusPage({ params }) {
  const { id } = await params;
  const initialData = await getOrder(id);

  if (!initialData) {
    notFound();
  }

  return (
    <main className="max-w-xl mx-auto py-12 px-4">
      <OrderTracker orderId={id} initialData={initialData} />
    </main>
  );
}