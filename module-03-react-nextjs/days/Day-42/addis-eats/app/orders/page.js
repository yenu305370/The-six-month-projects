import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';

const orders = [
  {
    id: 'ADD-2048',
    dish: 'Doro Wat + Fresh Salad',
    status: 'Preparing',
    eta: '18 min',
    total: '540 ETB',
  },
  {
    id: 'ADD-2049',
    dish: 'Shiro Wot Combo',
    status: 'Out for delivery',
    eta: '8 min',
    total: '410 ETB',
  },
  {
    id: 'ADD-2050',
    dish: 'Lunch Combo',
    status: 'Delivered',
    eta: 'Completed',
    total: '650 ETB',
  },
];

export default async function OrdersPage() {
  const session = await getSession();

  if (!session) {
    redirect('/signin');
  }

  return (
    <main style={{ maxWidth: 900, margin: '40px auto', padding: '0 20px 48px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, gap: 16, flexWrap: 'wrap' }}>
        <div>
          <p style={{ margin: 0, color: '#f97316', fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', fontSize: 12 }}>
            Live tracking
          </p>
          <h1 style={{ margin: '8px 0 0', fontSize: '2.2rem', color: '#111827' }}>My orders</h1>
        </div>
        <Link href="/menu" style={{ textDecoration: 'none', background: '#fff7ed', color: '#9a4d13', border: '1px solid #fdba74', borderRadius: 12, padding: '10px 14px', fontWeight: 700 }}>
          Browse menu
        </Link>
      </div>

      <div style={{ display: 'grid', gap: 16 }}>
        {orders.map((order) => (
          <Link key={order.id} href={`/orders/${order.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
            <article style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 18, padding: 20, boxShadow: '0 8px 18px rgba(0,0,0,0.04)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                <div>
                  <div style={{ color: '#64748b', fontSize: 12, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>Order #{order.id}</div>
                  <h2 style={{ margin: '6px 0 0', fontSize: '1.3rem', color: '#111827' }}>{order.dish}</h2>
                </div>
                <div style={{ background: order.status === 'Delivered' ? '#ecfdf5' : '#fff7ed', color: order.status === 'Delivered' ? '#065f46' : '#9a4d13', borderRadius: 999, padding: '8px 12px', fontWeight: 700 }}>
                  {order.status}
                </div>
              </div>

              <div style={{ marginTop: 18, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <div style={{ color: '#64748b', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>ETA</div>
                  <strong>{order.eta}</strong>
                </div>
                <div>
                  <div style={{ color: '#64748b', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>Total</div>
                  <strong>{order.total}</strong>
                </div>
                <div style={{ marginLeft: 'auto' }}>
                  <span style={{ color: '#f97316', fontWeight: 700 }}>Track order →</span>
                </div>
              </div>
            </article>
          </Link>
        ))}
      </div>
    </main>
  );
}