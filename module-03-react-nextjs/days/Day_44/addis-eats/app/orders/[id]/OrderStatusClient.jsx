// app/orders/[id]/OrderStatusClient.jsx
'use client';

import useSWR from 'swr';
import { fetcher } from '@/lib/fetcher';

export default function OrderStatusClient({ id, fallbackData }) {
  const { data: order, error } = useSWR(
    `/api/orders/${id}`,
    fetcher,
    {
      fallbackData,            // Initial render without blank state or spinner
      refreshInterval: 5000,   // Poll status every 5 seconds
      revalidateOnFocus: true,
    }
  );

  if (error) return <p style={{ color: 'red' }}>Error retrieving latest status.</p>;

  return (
    <div style={{ border: '1px solid #cbd5e1', borderRadius: 8, padding: 20, marginTop: 16 }}>
      <h3>{order.dishName}</h3>
      <p>Status: <strong style={{ color: '#2563eb' }}>{order.status}</strong></p>
      <p>Est. Kitchen Preparation: {order.estimatedMinutes} minutes</p>
      <small style={{ color: '#64748b' }}>Refreshing live every 5s</small>
    </div>
  );
}