import { notFound, redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import OrderStatusClient from './OrderStatusClient';

const orderCatalog = {
  'ADD-2048': {
    id: 'ADD-2048',
    dishName: 'Doro Wat + Fresh Salad',
    status: 'Preparing',
    estimatedMinutes: 18,
    customer: 'Amanuel Bekele',
    deliveryAddress: 'Bole Medhanialem, Addis Ababa',
    total: '540 ETB',
  },
  'ADD-2049': {
    id: 'ADD-2049',
    dishName: 'Shiro Wot Combo',
    status: 'Out for Delivery',
    estimatedMinutes: 8,
    customer: 'Amanuel Bekele',
    deliveryAddress: 'Kazanchis, Addis Ababa',
    total: '410 ETB',
  },
  'ADD-2050': {
    id: 'ADD-2050',
    dishName: 'Lunch Combo',
    status: 'Delivered',
    estimatedMinutes: 0,
    customer: 'Amanuel Bekele',
    deliveryAddress: 'Old Airport, Addis Ababa',
    total: '650 ETB',
  },
};

async function getOrder(id, userId) {
  const order = orderCatalog[id];

  if (!order) {
    return null;
  }

  return {
    ...order,
    userId,
  };
}

export default async function OrderDetailPage({ params }) {
  const session = await getSession();

  if (!session) {
    redirect('/signin');
  }

  const { id } = await params;
  const initialOrder = await getOrder(id, session.userId);

  if (!initialOrder) {
    notFound();
  }

  return (
    <div style={{ maxWidth: 700, margin: '40px auto', padding: 20 }}>
      <p style={{ margin: 0, color: '#f97316', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', fontSize: 12 }}>
        Live tracking
      </p>
      <h1 style={{ margin: '10px 0 4px', fontSize: '2.1rem', color: '#111827' }}>Order Details #{id}</h1>
      <OrderStatusClient id={id} fallbackData={initialOrder} />
    </div>
  );
}
