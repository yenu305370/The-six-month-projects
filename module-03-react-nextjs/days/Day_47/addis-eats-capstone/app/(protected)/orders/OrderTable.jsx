import Link from 'next/link';
import { formatETB } from '@/lib/formatters';

const PAGE_SIZE = 5;

function makeHref(basePath, page, sort, preview) {
  const query = new URLSearchParams({ page: String(page), sort });
  if (preview) query.set('preview', preview);
  return `${basePath}?${query.toString()}`;
}

function statusStyle(status) {
  switch (status) {
    case 'PENDING': return 'bg-amber-100 text-amber-800';
    case 'PREPARING': return 'bg-orange-100 text-orange-800';
    case 'ON_THE_WAY': return 'bg-sky-100 text-sky-800';
    case 'DELIVERED': return 'bg-emerald-100 text-emerald-800';
    case 'CANCELLED': return 'bg-rose-100 text-rose-800';
    default: return 'bg-slate-100 text-slate-700';
  }
}

export default function OrderTable({
  orders,
  searchParams = {},
  basePath = '/orders',
  pageSize = PAGE_SIZE,
}) {
  const requestedSort = Array.isArray(searchParams.sort)
    ? searchParams.sort[0]
    : searchParams.sort;
  const sort = ['oldest', 'highest', 'lowest'].includes(requestedSort)
    ? requestedSort
    : 'newest';
  const sortedOrders = [...orders].sort((left, right) => {
    if (sort === 'oldest') return new Date(left.createdAt) - new Date(right.createdAt);
    if (sort === 'highest') return Number(right.total) - Number(left.total);
    if (sort === 'lowest') return Number(left.total) - Number(right.total);
    return new Date(right.createdAt) - new Date(left.createdAt);
  });

  const requestedPage = Number.parseInt(
    Array.isArray(searchParams.page) ? searchParams.page[0] : searchParams.page,
    10
  );
  const pageCount = Math.max(1, Math.ceil(sortedOrders.length / pageSize));
  const page = Number.isFinite(requestedPage)
    ? Math.min(Math.max(requestedPage, 1), pageCount)
    : 1;
  const visibleOrders = sortedOrders.slice((page - 1) * pageSize, page * pageSize);
  const preview = Array.isArray(searchParams.preview)
    ? searchParams.preview[0]
    : searchParams.preview;
  const oldestSort = sort === 'oldest' ? 'newest' : 'oldest';
  const totalSort = sort === 'highest' ? 'lowest' : 'highest';

  return (
    <section className="overflow-hidden rounded-3xl border border-orange-100 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div>
          <h2 className="font-extrabold text-slate-900">Orders</h2>
          <p className="mt-1 text-xs text-slate-500">
            {orders.length} {orders.length === 1 ? 'order' : 'orders'} · sorted by {sort.replace('-', ' ')}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs font-bold">
          <Link
            href={makeHref(basePath, 1, oldestSort, preview)}
            aria-current={sort === 'newest' || sort === 'oldest' ? 'true' : undefined}
            className="rounded-full border border-orange-200 px-3 py-2 text-orange-800 hover:bg-orange-50"
          >
            {sort === 'oldest' ? 'Oldest first' : 'Newest first'}
          </Link>
          <Link
            href={makeHref(basePath, 1, totalSort, preview)}
            className="rounded-full border border-slate-200 px-3 py-2 text-slate-700 hover:bg-slate-50"
          >
            {sort === 'highest' ? 'Lowest total' : 'Highest total'}
          </Link>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse text-left text-sm">
          <caption className="sr-only">Orders, with sorting and pagination</caption>
          <thead className="bg-[#fbf8f2] text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th scope="col" className="px-5 py-3">Order</th>
              <th scope="col" className="px-5 py-3">Neighborhood</th>
              <th scope="col" className="px-5 py-3">
                <Link href={makeHref(basePath, 1, oldestSort, preview)} className="underline decoration-slate-300 underline-offset-4 hover:text-orange-800">
                  Date
                </Link>
              </th>
              <th scope="col" className="px-5 py-3">Status</th>
              <th scope="col" className="px-5 py-3 text-right">
                <Link href={makeHref(basePath, 1, totalSort, preview)} className="underline decoration-slate-300 underline-offset-4 hover:text-orange-800">
                  Total
                </Link>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {visibleOrders.length ? visibleOrders.map((order) => (
              <tr key={order.id} className="hover:bg-orange-50/40">
                <th scope="row" className="px-5 py-4 font-bold text-slate-900">
                  {basePath === '/orders' ? (
                    <Link href={`/orders/${encodeURIComponent(order.id)}`} className="underline decoration-orange-300 underline-offset-4 hover:text-orange-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700">
                      {order.id}
                    </Link>
                  ) : order.id}
                </th>
                <td className="px-5 py-4 text-slate-600">{order.neighborhood || 'Unspecified'}</td>
                <td className="px-5 py-4 text-slate-600">
                  {Number.isNaN(new Date(order.createdAt).getTime())
                    ? 'Date unavailable'
                    : new Date(order.createdAt).toLocaleDateString('en-ET', {
                        day: 'numeric', month: 'short', year: 'numeric',
                      })}
                </td>
                <td className="px-5 py-4">
                  <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${statusStyle(order.status)}`}>
                    {String(order.status || 'UNKNOWN').replaceAll('_', ' ')}
                  </span>
                </td>
                <td className="px-5 py-4 text-right font-extrabold text-slate-900">{formatETB(Number(order.total) || 0)}</td>
              </tr>
            )) : (
              <tr>
                <td colSpan={5} className="px-5 py-12 text-center">
                  <p className="font-bold text-slate-800">No orders yet</p>
                  <p className="mt-1 text-sm text-slate-500">New orders will appear here when customers check out.</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <nav aria-label="Order table pages" className="flex items-center justify-between border-t border-slate-100 px-5 py-4">
        <span className="text-xs text-slate-500">Page {page} of {pageCount}</span>
        <div className="flex gap-2">
          {page > 1 ? (
            <Link href={makeHref(basePath, page - 1, sort, preview)} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50">Previous</Link>
          ) : (
            <span aria-disabled="true" className="rounded-lg border border-slate-100 px-3 py-2 text-xs font-bold text-slate-300">Previous</span>
          )}
          {page < pageCount ? (
            <Link href={makeHref(basePath, page + 1, sort, preview)} className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-bold text-white hover:bg-orange-700">Next</Link>
          ) : (
            <span aria-disabled="true" className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-bold text-slate-400">Next</span>
          )}
        </div>
      </nav>
    </section>
  );
}
