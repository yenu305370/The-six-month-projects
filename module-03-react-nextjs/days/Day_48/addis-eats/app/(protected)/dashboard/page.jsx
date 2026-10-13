import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { listAllOrders } from '@/lib/db/orders';
import { ADDIS_NEIGHBORHOODS } from '@/lib/neighborhoods';
import { formatETB } from '@/lib/formatters';
import OrderTable from '../orders/OrderTable';
import RevenueChart from './RevenueChart';

export const metadata = {
  title: 'Staff Dashboard',
  description: 'Revenue and order activity for Addis Eats staff.',
};

function asQueryValue(value) {
  return Array.isArray(value) ? value[0] : value;
}

function dateKey(date) {
  return date.toISOString().slice(0, 10);
}

function getNeighborhood(order) {
  if (ADDIS_NEIGHBORHOODS.includes(order.neighborhood)) return order.neighborhood;
  const address = String(order.deliveryAddress || '').toLocaleLowerCase();
  return (
    ADDIS_NEIGHBORHOODS.find(
      (neighborhood) => neighborhood !== 'Other' && address.includes(neighborhood.toLocaleLowerCase())
    ) || 'Unspecified'
  );
}

function buildDashboardSummary(orders) {
  const revenueByNeighborhood = new Map();
  const revenueOrders = orders.filter((order) => order.status !== 'CANCELLED');

  // Payment Breakdown
  const paymentMethodCounts = {
    telebirr: 0,
    cbe_birr: 0,
    cash_on_delivery: 0,
    other: 0,
  };

  for (const order of revenueOrders) {
    const neighborhood = getNeighborhood(order);
    const amount = Number(order.total);
    if (!Number.isFinite(amount) || amount < 0) continue;

    revenueByNeighborhood.set(
      neighborhood,
      (revenueByNeighborhood.get(neighborhood) || 0) + amount
    );

    // Track payment channel if present
    const method = String(order.paymentMethod || '').toLowerCase();
    if (method.includes('telebirr')) {
      paymentMethodCounts.telebirr += 1;
    } else if (method.includes('cbe')) {
      paymentMethodCounts.cbe_birr += 1;
    } else if (method.includes('cash') || method.includes('cod')) {
      paymentMethodCounts.cash_on_delivery += 1;
    } else {
      paymentMethodCounts.other += 1;
    }
  }

  // 7-day trend calculation
  const today = new Date();
  const lastSevenDays = [];
  const firstDay = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - 6));
  for (let offset = 0; offset < 7; offset += 1) {
    const date = new Date(firstDay);
    date.setUTCDate(firstDay.getUTCDate() + offset);
    lastSevenDays.push({
      date: dateKey(date),
      label: new Intl.DateTimeFormat('en-ET', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(date),
      shortLabel: new Intl.DateTimeFormat('en-ET', { day: 'numeric', timeZone: 'UTC' }).format(date),
      orders: 0,
    });
  }

  const dailyCounts = new Map(lastSevenDays.map((day) => [day.date, day]));
  for (const order of orders) {
    const createdAt = new Date(order.createdAt);
    if (Number.isNaN(createdAt.getTime())) continue;
    const day = dailyCounts.get(dateKey(createdAt));
    if (day) day.orders += 1;
  }

  const totalRevenue = revenueOrders.reduce((sum, order) => {
    const amount = Number(order.total);
    return Number.isFinite(amount) && amount > 0 ? sum + amount : sum;
  }, 0);

  return {
    totalOrders: orders.length,
    totalRevenue,
    averageOrderValue: revenueOrders.length ? totalRevenue / revenueOrders.length : 0,
    revenueByNeighborhood: [...revenueByNeighborhood.entries()]
      .map(([neighborhood, revenue]) => ({ neighborhood, revenue }))
      .sort((left, right) => right.revenue - left.revenue),
    dailyOrders: lastSevenDays,
    paymentMethodCounts,
  };
}

function StatePreviewLinks() {
  return (
    <details className="rounded-2xl border border-dashed border-slate-200 bg-white/70 px-4 py-3 text-sm text-slate-600">
      <summary className="cursor-pointer font-bold text-slate-700">Preview dashboard states</summary>
      <div className="mt-3 flex flex-wrap gap-2">
        <Link href="/dashboard" className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold hover:bg-slate-50">Data</Link>
        <Link href="/dashboard?preview=loading" className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold hover:bg-slate-50">Loading</Link>
        <Link href="/dashboard?preview=empty" className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold hover:bg-slate-50">Empty</Link>
        <Link href="/dashboard?preview=error" className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold hover:bg-slate-50">Error</Link>
      </div>
      <p className="mt-2 text-xs text-slate-500">These links preview each screen state without changing order data.</p>
    </details>
  );
}

export default async function DashboardPage({ searchParams, sectionLabel = 'Staff' }) {
  const session = await getSession();
  if (!session) redirect('/signin?next=/dashboard');
  if (session.role !== 'staff') redirect('/orders');

  const query = await searchParams;
  const preview = asQueryValue(query?.preview);
  if (preview === 'error') throw new Error('Dashboard error state preview.');
  if (preview === 'loading') await new Promise((resolve) => setTimeout(resolve, 1100));

  const orders = preview === 'empty' ? [] : await listAllOrders();
  const summary = buildDashboardSummary(orders);
  
  // Categorized order states
  const preparingOrders = orders.filter((o) => o.status === 'PREPARING').length;
  const inTransitOrders = orders.filter((o) => ['OUT_FOR_DELIVERY', 'ON_THE_WAY'].includes(o.status)).length;
  const activeOrders = orders.filter((order) => !['CANCELLED', 'DELIVERED'].includes(order.status)).length;

  return (
    <main className="mx-auto max-w-[88rem] space-y-6 p-5 sm:p-6 md:p-10">
      {/* Top Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-orange-100 pb-5">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.2em] text-orange-700">Addis Eats · {sectionLabel}</p>
          <h1 className="mt-2 text-3xl font-black text-slate-900">Operations Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">Real-time revenue, order telemetry, and delivery logistics.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <a
            href="/api/admin/dashboard/export"
            download
            className="rounded-xl border border-orange-200 bg-white px-4 py-3 text-sm font-bold text-orange-800 shadow-sm transition-colors hover:bg-orange-50"
          >
            Download orders CSV
          </a>
          <Link
            href="/kitchen"
            className="rounded-xl bg-slate-900 px-4 py-3 text-sm font-bold text-white hover:bg-orange-700 transition-colors shadow-sm"
          >
            Open Kitchen Queue
          </Link>
        </div>
      </div>

      {/* Empty State Banner */}
      {orders.length === 0 && (
        <section className="rounded-3xl border border-dashed border-orange-300 bg-white p-7 sm:p-9" aria-labelledby="empty-dashboard-title">
          <p className="text-xs font-black uppercase tracking-[0.16em] text-orange-700">A fresh start</p>
          <h2 id="empty-dashboard-title" className="mt-2 text-xl font-extrabold text-slate-900">No orders to report yet</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">Revenue and order trends will appear here after the first customer checks out. The dashboard is ready to collect them.</p>
          <Link href="/menu" className="mt-4 inline-flex rounded-xl bg-orange-600 px-4 py-3 text-sm font-bold text-white hover:bg-orange-700">
            Browse the menu
          </Link>
        </section>
      )}

      {/* Metric KPI Cards (Expanded to 4 columns) */}
      <section aria-label="Order summary" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <article className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Total Revenue</p>
          <p className="mt-2 text-2xl font-black text-slate-900">{formatETB(summary.totalRevenue)}</p>
          <p className="mt-1 text-xs text-slate-500">Non-cancelled orders · Ethiopian birr (ETB)</p>
        </article>

        <article className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Average Order Value</p>
          <p className="mt-2 text-2xl font-black text-slate-900">{formatETB(summary.averageOrderValue)}</p>
          <p className="mt-1 text-xs text-slate-500">{summary.totalOrders} total recorded orders</p>
        </article>

        <article className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Active Pipeline</p>
          <p className="mt-2 text-2xl font-black text-slate-900">{activeOrders}</p>
          <p className="mt-1 text-xs text-slate-500">
            {preparingOrders} cooking • {inTransitOrders} in transit
          </p>
        </article>

        <article className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Digital Payments</p>
          <p className="mt-2 text-2xl font-black text-slate-900">
            {summary.paymentMethodCounts.telebirr + summary.paymentMethodCounts.cbe_birr} Orders
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Telebirr & CBE Birr gateway
          </p>
        </article>
      </section>

      {/* Revenue Charts & Neighborhood Performance */}
      <RevenueChart
        revenueByNeighborhood={summary.revenueByNeighborhood}
        dailyOrders={summary.dailyOrders}
      />

      {/* Orders Table */}
      <OrderTable orders={orders} searchParams={query || {}} basePath="/dashboard" pageSize={5} />

      {/* State Preview Links */}
      <StatePreviewLinks />
    </main>
  );
}
