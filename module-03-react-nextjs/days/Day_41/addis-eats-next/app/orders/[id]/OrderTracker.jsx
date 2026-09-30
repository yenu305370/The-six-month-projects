'use client';

import useSWR from 'swr';
import { fetcher } from '@/lib/fetcher';

export default function OrderTracker({ orderId, initialData }) {
  const { data: order, error, isValidating } = useSWR(
    `/api/orders/${orderId}`,
    fetcher,
    {
      fallbackData: initialData, // Prevents loading spinner on initial paint
      refreshInterval: 5000,    // Polls live every 5 seconds
      revalidateOnFocus: true,
    }
  );

  if (error) {
    return <div className="p-4 bg-red-50 text-red-700 rounded-lg">Failed to retrieve order updates.</div>;
  }

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Delivered':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case 'Out for Delivery':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'Preparing':
        return 'bg-amber-100 text-amber-800 border-amber-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-6 space-y-6">
      <div className="flex justify-between items-center border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Order #{order.id}</h1>
          <p className="text-xs text-gray-500 mt-1">Customer: {order.customer}</p>
        </div>
        <div className="text-right">
          <span className={`inline-block px-3 py-1 text-xs font-semibold rounded-full border ${getStatusBadge(order.status)}`}>
            {order.status}
          </span>
          {isValidating && (
            <p className="text-[11px] text-amber-600 mt-1 animate-pulse font-medium">
              Checking status...
            </p>
          )}
        </div>
      </div>

      <div>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-500 mb-3">Items Ordered</h2>
        <ul className="divide-y divide-gray-100 text-sm">
         {order.items?.map((item) => (
            <li key={item.name} className="py-2.5 flex justify-between">
              <span className="font-medium text-gray-800">{item.name} × {item.quantity}</span>
              <span className="font-mono text-gray-600">${(item.price * item.quantity).toFixed(2)}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="pt-4 border-t flex justify-between items-center text-xs text-gray-400">
        <span>Auto-refreshing every 5 seconds</span>
        <span>Last synced: {order.updatedAt || 'Just now'}</span>
      </div>
    </div>
  );
}