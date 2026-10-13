'use client';

import { formatETB } from '@/lib/formatters';

const chartWidth = 640;
const chartHeight = 280;
const plot = { left: 76, right: 20, top: 18, bottom: 54 };
const etbTickFormatter = new Intl.NumberFormat('en-ET', {
  style: 'currency',
  currency: 'ETB',
  notation: 'compact',
  maximumFractionDigits: 1,
});

function getTickValues(maxValue) {
  const step = Math.max(1, Math.ceil(maxValue / 4));
  return [0, step, step * 2, step * 3, step * 4];
}

function RevenueBars({ data }) {
  const titleId = 'revenue-chart-title';
  const descriptionId = 'revenue-chart-description';
  const plotWidth = chartWidth - plot.left - plot.right;
  const plotHeight = chartHeight - plot.top - plot.bottom;
  const peak = Math.max(1, ...data.map((item) => item.revenue));
  const ticks = getTickValues(peak);
  const y = (value) => plot.top + plotHeight - (value / ticks.at(-1)) * plotHeight;
  const slotWidth = plotWidth / Math.max(data.length, 1);
  const barWidth = Math.min(46, slotWidth * 0.56);

  return (
    <>
      <div className="h-72 w-full" aria-label="Revenue by neighborhood bar chart">
        <svg className="h-full w-full" viewBox={`0 0 ${chartWidth} ${chartHeight}`} role="img" aria-labelledby={`${titleId} ${descriptionId}`}>
          <title id={titleId}>Revenue by neighborhood</title>
          <desc id={descriptionId}>Bar chart of revenue in Ethiopian birr for each neighborhood. Exact values are also available in the table below.</desc>
          {ticks.map((tick) => (
            <g key={tick}>
              <line x1={plot.left} x2={chartWidth - plot.right} y1={y(tick)} y2={y(tick)} stroke="#e7e5e4" strokeDasharray="4 5" />
              <text x={plot.left - 10} y={y(tick) + 4} textAnchor="end" fill="#78716c" fontSize="11">{etbTickFormatter.format(tick)}</text>
            </g>
          ))}
          {data.map((item, index) => {
            const x = plot.left + slotWidth * index + (slotWidth - barWidth) / 2;
            const barY = y(item.revenue);
            return (
              <g key={item.neighborhood}>
                <rect x={x} y={barY} width={barWidth} height={Math.max(0, plot.top + plotHeight - barY)} rx="7" fill="#ea580c">
                  <title>{`${item.neighborhood}: ${formatETB(item.revenue)}`}</title>
                </rect>
                <text x={x + barWidth / 2} y={chartHeight - 22} textAnchor="middle" fill="#57534e" fontSize="11">{item.neighborhood}</text>
              </g>
            );
          })}
          <text x="18" y={plot.top + plotHeight / 2} transform={`rotate(-90 18 ${plot.top + plotHeight / 2})`} textAnchor="middle" fill="#78716c" fontSize="11">Revenue (ETB)</text>
        </svg>
      </div>
      <div className="mt-3 overflow-x-auto rounded-xl border border-slate-100">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Revenue chart data by neighborhood in Ethiopian birr</caption>
          <thead className="bg-slate-50 text-xs text-slate-500"><tr><th scope="col" className="px-4 py-2">Neighborhood</th><th scope="col" className="px-4 py-2 text-right">Revenue (ETB)</th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {data.length ? data.map((item) => <tr key={item.neighborhood}><th scope="row" className="px-4 py-2 font-semibold text-slate-700">{item.neighborhood}</th><td className="px-4 py-2 text-right tabular-nums text-slate-700">{formatETB(item.revenue)}</td></tr>) : <tr><td colSpan={2} className="px-4 py-3 text-center text-slate-500">No revenue data for this period.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}

function OrdersLine({ data }) {
  const titleId = 'orders-chart-title';
  const descriptionId = 'orders-chart-description';
  const plotWidth = chartWidth - plot.left - plot.right;
  const plotHeight = chartHeight - plot.top - plot.bottom;
  const peak = Math.max(1, ...data.map((item) => item.orders));
  const ticks = getTickValues(peak);
  const maxTick = ticks.at(-1);
  const x = (index) => plot.left + (data.length <= 1 ? plotWidth / 2 : (plotWidth * index) / (data.length - 1));
  const y = (value) => plot.top + plotHeight - (value / maxTick) * plotHeight;
  const points = data.map((item, index) => `${x(index)},${y(item.orders)}`).join(' ');

  return (
    <>
      <div className="h-72 w-full" aria-label="Orders per day line chart for the last seven days">
        <svg className="h-full w-full" viewBox={`0 0 ${chartWidth} ${chartHeight}`} role="img" aria-labelledby={`${titleId} ${descriptionId}`}>
          <title id={titleId}>Orders per day · last 7 days</title>
          <desc id={descriptionId}>Line chart of the number of orders placed per day over the past seven days. Exact values are also available in the table below.</desc>
          {ticks.map((tick) => (
            <g key={tick}>
              <line x1={plot.left} x2={chartWidth - plot.right} y1={y(tick)} y2={y(tick)} stroke="#e7e5e4" strokeDasharray="4 5" />
              <text x={plot.left - 10} y={y(tick) + 4} textAnchor="end" fill="#78716c" fontSize="11">{tick}</text>
            </g>
          ))}
          {data.length > 1 && <polyline points={points} fill="none" stroke="#c2410c" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />}
          {data.map((item, index) => (
            <g key={item.date}>
              <circle cx={x(index)} cy={y(item.orders)} r="5" fill="#fff" stroke="#c2410c" strokeWidth="3"><title>{`${item.label}: ${item.orders} ${item.orders === 1 ? 'order' : 'orders'}`}</title></circle>
              <text x={x(index)} y={chartHeight - 22} textAnchor="middle" fill="#57534e" fontSize="11">{item.shortLabel}</text>
            </g>
          ))}
          <text x="18" y={plot.top + plotHeight / 2} transform={`rotate(-90 18 ${plot.top + plotHeight / 2})`} textAnchor="middle" fill="#78716c" fontSize="11">Orders</text>
        </svg>
      </div>
      <div className="mt-3 overflow-x-auto rounded-xl border border-slate-100">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Order count by day for the last seven days</caption>
          <thead className="bg-slate-50 text-xs text-slate-500"><tr><th scope="col" className="px-4 py-2">Date</th><th scope="col" className="px-4 py-2 text-right">Orders</th></tr></thead>
          <tbody className="divide-y divide-slate-100">{data.map((item) => <tr key={item.date}><th scope="row" className="px-4 py-2 font-semibold text-slate-700">{item.label}</th><td className="px-4 py-2 text-right tabular-nums text-slate-700">{item.orders}</td></tr>)}</tbody>
        </table>
      </div>
    </>
  );
}

export default function RevenueChart({ revenueByNeighborhood, dailyOrders }) {
  const totalRevenue = revenueByNeighborhood.reduce((sum, item) => sum + item.revenue, 0);
  const totalOrders = dailyOrders.reduce((sum, item) => sum + item.orders, 0);

  return (
    <section aria-label="Revenue and order charts" className="grid gap-5 xl:grid-cols-2">
      <article className="rounded-3xl border border-orange-100 bg-white p-5 shadow-sm md:p-6">
        <div className="mb-3">
          <p className="text-xs font-black uppercase tracking-[0.16em] text-orange-700">Revenue by neighborhood</p>
          <h2 className="mt-1 text-lg font-extrabold text-slate-900">Placed-order revenue</h2>
          <p className="mt-1 text-xs text-slate-500">Unit: Ethiopian birr (ETB) · cancelled orders excluded</p>
        </div>
        <RevenueBars data={revenueByNeighborhood} />
      </article>
      <article className="rounded-3xl border border-orange-100 bg-white p-5 shadow-sm md:p-6">
        <div className="mb-3">
          <p className="text-xs font-black uppercase tracking-[0.16em] text-orange-700">Orders over time</p>
          <h2 className="mt-1 text-lg font-extrabold text-slate-900">Orders per day · last 7 days</h2>
          <p className="mt-1 text-xs text-slate-500">Unit: orders · {totalOrders} orders in this range</p>
        </div>
        <OrdersLine data={dailyOrders} />
      </article>
      <p className="sr-only">Revenue across all neighborhoods: {formatETB(totalRevenue)}.</p>
    </section>
  );
}
