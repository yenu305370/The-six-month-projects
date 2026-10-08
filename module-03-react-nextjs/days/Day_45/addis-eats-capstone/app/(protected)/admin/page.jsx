import { requireAuth } from '@/lib/auth';
import { activeOrders, dishes } from '@/lib/data';
import { redirect } from 'next/navigation';
import { formatETB } from '@/lib/formatters';
import OrderAnalytics from '@/components/OrderAnalytics';

export const metadata = {
  title: 'Executive Admin Dashboard | Addis Eats',
  description: 'Manage store analytics, operational queue, and revenue status.',
};

export default async function AdminDashboardPage() {
  let session;
  try {
    session = await requireAuth();
  } catch {
    redirect('/signin?next=/admin');
  }

  if (session.role !== 'staff' && session.role !== 'admin') {
    return (
      <main className="max-w-4xl mx-auto my-16 p-8 bg-white border border-rose-200 rounded-2xl shadow-sm text-center">
        <h1 className="text-2xl font-extrabold text-rose-600 mb-2">Access Denied</h1>
        <p className="text-slate-600 text-sm">You require administrative permissions to access the business portal.</p>
      </main>
    );
  }

  const totalRevenue = activeOrders.reduce((sum, o) => sum + o.total, 0);
  const totalOrders = activeOrders.length;
  const activeQueue = activeOrders.filter((o) => o.status === 'PREPARING' || o.status === 'PENDING').length;

  const weeklyAnalyticsData = [
    { day: 'Mon', total: 4200 },
    { day: 'Tue', total: 5100 },
    { day: 'Wed', total: 3800 },
    { day: 'Thu', total: 6400 },
    { day: 'Fri', total: 8900 },
    { day: 'Sat', total: 11200 },
    { day: 'Sun', total: 9500 },
  ];

  return (
    <main className="max-w-7xl mx-auto p-6 md:p-10 space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-200/80 pb-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-amber-600">Enterprise Operations</span>
          <h1 className="text-3xl font-extrabold text-slate-900">Executive Management Dashboard</h1>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="p-6 bg-slate-900 text-white rounded-2xl shadow-lg border border-slate-800">
          <p className="text-xs font-semibold text-slate-400 mb-1">Total Gross Revenue</p>
          <p className="text-2xl font-black text-amber-400">{formatETB(totalRevenue)}</p>
        </div>

        <div className="p-6 bg-white border border-slate-200/80 rounded-2xl shadow-sm">
          <p className="text-xs font-semibold text-slate-500 mb-1">Total Volume</p>
          <p className="text-2xl font-black text-slate-900">{totalOrders} Orders</p>
        </div>

        <div className="p-6 bg-white border border-slate-200/80 rounded-2xl shadow-sm">
          <p className="text-xs font-semibold text-slate-500 mb-1">Active Kitchen Queue</p>
          <p className="text-2xl font-black text-amber-600">{activeQueue} Preparation</p>
        </div>

        <div className="p-6 bg-white border border-slate-200/80 rounded-2xl shadow-sm">
          <p className="text-xs font-semibold text-slate-500 mb-1">Active Catalog</p>
          <p className="text-2xl font-black text-slate-900">{dishes.length} Items</p>
        </div>
      </div>

      <OrderAnalytics data={weeklyAnalyticsData} />
    </main>
  );
}