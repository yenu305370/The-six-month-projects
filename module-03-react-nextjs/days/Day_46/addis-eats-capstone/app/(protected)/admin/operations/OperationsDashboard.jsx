'use client';

import { useMemo, useState, useTransition } from 'react';
import { advanceOrderStatus } from '@/actions/orders';

const currency = new Intl.NumberFormat('en-ET', { maximumFractionDigits: 0 });
const money = (value) => `ETB ${currency.format(value || 0)}`;
const nextStatus = { PENDING: 'PREPARING', PREPARING: 'ON_THE_WAY', ON_THE_WAY: 'DELIVERED' };
const statusLabel = { PENDING: 'Pending', PREPARING: 'Preparing', ON_THE_WAY: 'On the way', DELIVERED: 'Delivered', CANCELLED: 'Cancelled' };

function Metric({ label, value, note }) {
  return <article className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"><p className="text-sm font-medium text-stone-500">{label}</p><p className="mt-3 text-2xl font-bold tracking-tight text-stone-900">{value}</p><p className="mt-2 text-xs text-stone-500">{note}</p></article>;
}

export default function OperationsDashboard({ orders: initialOrders, dishes }) {
  const [orders, setOrders] = useState(initialOrders);
  const [filter, setFilter] = useState('All');
  const [message, setMessage] = useState('');
  const [pending, startTransition] = useTransition();

  const activeOrders = orders.filter((order) => !['DELIVERED', 'CANCELLED'].includes(order.status));
  const revenue = orders.filter((order) => order.status !== 'CANCELLED').reduce((sum, order) => sum + order.total, 0);
  const neighborhoods = useMemo(() => {
    const totals = new Map();
    for (const order of orders) {
      if (order.status === 'CANCELLED') continue;
      totals.set(order.neighborhood, (totals.get(order.neighborhood) || 0) + order.total);
    }
    return [...totals].sort((a, b) => b[1] - a[1]);
  }, [orders]);
  const popularDishes = useMemo(() => {
    const counts = new Map();
    for (const order of orders) {
      if (order.status === 'CANCELLED') continue;
      for (const item of order.items) counts.set(item.name, (counts.get(item.name) || 0) + item.quantity);
    }
    return [...counts].sort((a, b) => b[1] - a[1]).slice(0, 5);
  }, [orders]);
  const maxNeighborhoodRevenue = Math.max(1, ...neighborhoods.map(([, value]) => value));
  const visibleOrders = orders.filter((order) => filter === 'All' || order.status === filter);

  function advance(orderId) {
    setMessage('');
    startTransition(async () => {
      const result = await advanceOrderStatus(orderId);
      if (!result.success) {
        setMessage(result.error || 'Could not update this order.');
        return;
      }
      setOrders((current) => current.map((order) => order.id === orderId ? { ...order, status: result.status } : order));
      setMessage(`Order ${orderId} updated to ${statusLabel[result.status]}.`);
    });
  }

  return (
    <main className="min-h-screen bg-stone-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div><p className="text-sm font-semibold uppercase tracking-[0.16em] text-orange-700">Addis Eats · Admin</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-stone-950">Operations dashboard</h1><p className="mt-2 text-sm text-stone-600">Live summaries from the orders and menu already saved in Day 46.</p></div>
          <a href="/admin" className="inline-flex min-h-11 items-center justify-center rounded-xl border border-stone-300 bg-white px-4 text-sm font-semibold text-stone-800 hover:bg-stone-100">Revenue analytics</a>
        </header>

        <section aria-label="Order summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Metric label="Recorded revenue" value={money(revenue)} note="Non-cancelled orders in the saved order list" />
          <Metric label="Total orders" value={orders.length} note="All saved order records" />
          <Metric label="In progress" value={activeOrders.length} note="Pending, preparing, or on the way" />
          <Metric label="Menu items" value={dishes.length} note="Items in the current Day 46 menu" />
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <article className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm"><div><h2 className="text-lg font-bold text-stone-900">Revenue by neighborhood</h2><p className="mt-1 text-sm text-stone-500">ETB totals from non-cancelled orders</p></div>
            {neighborhoods.length ? <div className="mt-6 space-y-4">{neighborhoods.map(([name, value]) => <div key={name}><div className="mb-1.5 flex justify-between gap-4 text-sm"><span className="font-medium text-stone-700">{name}</span><span className="tabular-nums text-stone-600">{money(value)}</span></div><div className="h-2.5 overflow-hidden rounded-full bg-stone-100"><div className="h-full rounded-full bg-orange-500" style={{ width: `${Math.max(4, value / maxNeighborhoodRevenue * 100)}%` }} /></div></div>)}</div> : <p className="mt-6 rounded-xl bg-stone-50 p-5 text-sm text-stone-600">No order data yet. Neighborhood revenue will appear when orders are saved.</p>}
          </article>
          <article className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm"><h2 className="text-lg font-bold text-stone-900">Most ordered dishes</h2><p className="mt-1 text-sm text-stone-500">Quantities summed from saved orders</p>
            {popularDishes.length ? <ol className="mt-5 divide-y divide-stone-100">{popularDishes.map(([name, quantity], index) => <li key={name} className="flex items-center justify-between gap-4 py-3"><span className="flex items-center gap-3"><span className="flex size-8 items-center justify-center rounded-full bg-orange-50 text-sm font-bold text-orange-800">{index + 1}</span><span className="font-medium text-stone-800">{name}</span></span><span className="text-sm text-stone-500">{quantity} ordered</span></li>)}</ol> : <p className="mt-6 rounded-xl bg-stone-50 p-5 text-sm text-stone-600">No dish quantities to summarize yet.</p>}
          </article>
        </section>

        <section className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-4 border-b border-stone-200 p-5 sm:flex-row sm:items-center"><div><h2 className="text-lg font-bold text-stone-900">Order management</h2><p className="mt-1 text-sm text-stone-500">Advance eligible orders through the existing staff workflow.</p></div><label className="flex items-center gap-2 text-sm text-stone-600">Status<select value={filter} onChange={(event) => setFilter(event.target.value)} className="min-h-10 rounded-lg border border-stone-300 bg-white px-3 font-medium text-stone-800"><option value="All">All</option>{Object.keys(statusLabel).map((status) => <option key={status} value={status}>{statusLabel[status]}</option>)}</select></label></div>
          {message && <p role="status" className="border-b border-orange-100 bg-orange-50 px-5 py-3 text-sm text-orange-900">{message}</p>}
          <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead className="bg-stone-50 text-xs uppercase tracking-wide text-stone-500"><tr><th className="px-5 py-3 font-semibold">Order</th><th className="px-5 py-3 font-semibold">Customer</th><th className="px-5 py-3 font-semibold">Neighborhood</th><th className="px-5 py-3 font-semibold">Items</th><th className="px-5 py-3 font-semibold">Total</th><th className="px-5 py-3 font-semibold">Status</th><th className="px-5 py-3 font-semibold">Action</th></tr></thead><tbody className="divide-y divide-stone-100">{visibleOrders.map((order) => <tr key={order.id} className="align-middle"><td className="whitespace-nowrap px-5 py-4 font-semibold text-stone-900">{order.id}<div className="mt-1 text-xs font-normal text-stone-500">{new Date(order.createdAt).toLocaleString()}</div></td><td className="px-5 py-4 text-stone-700">{order.customerName}</td><td className="px-5 py-4 text-stone-700">{order.neighborhood}</td><td className="px-5 py-4 text-stone-600">{order.items.map((item) => `${item.name} × ${item.quantity}`).join(', ')}</td><td className="whitespace-nowrap px-5 py-4 font-medium text-stone-800">{money(order.total)}</td><td className="px-5 py-4"><span className="inline-flex rounded-full bg-stone-100 px-2.5 py-1 text-xs font-semibold text-stone-700">{statusLabel[order.status] || order.status}</span></td><td className="px-5 py-4">{nextStatus[order.status] ? <button type="button" onClick={() => advance(order.id)} disabled={pending} className="min-h-10 whitespace-nowrap rounded-lg bg-orange-600 px-3 text-xs font-semibold text-white hover:bg-orange-700 disabled:cursor-wait disabled:opacity-60">{pending ? 'Saving…' : `Mark ${statusLabel[nextStatus[order.status]]}`}</button> : <span className="text-xs text-stone-400">Complete</span>}</td></tr>)}</tbody></table></div>
          {visibleOrders.length === 0 && <p className="p-8 text-center text-sm text-stone-500">No orders match this status.</p>}
        </section>

        <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm"><h2 className="text-lg font-bold text-stone-900">Current menu</h2><p className="mt-1 text-sm text-stone-500">Catalog items and prices from Day 46.</p><ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{dishes.map((dish) => <li key={dish.id} className="flex min-h-16 items-center justify-between gap-3 rounded-xl border border-stone-100 bg-stone-50 px-4 py-3"><div><p className="font-semibold text-stone-800">{dish.name}</p><p className="mt-1 text-xs text-stone-500">{dish.category}</p></div><span className="whitespace-nowrap text-sm font-semibold text-orange-800">{money(dish.price)}</span></li>)}</ul></section>
      </div>
    </main>
  );
}
