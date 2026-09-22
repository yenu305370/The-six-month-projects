import { useState, useMemo } from 'react';
import { 
  AlertTriangle, 
  Printer, 
  Clock, 
  Flame, 
  ChefHat, 
  DollarSign, 
  Power, 
  XCircle, 
  RefreshCw, 
  ArrowLeft,
  Search,
  LayoutDashboard,
  ClipboardList,
  PackageCheck,
  Settings,
  BarChart3,
  CheckCircle2,
  TrendingUp
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useOrder } from '../store/useOrder';
import NotificationToast from '../components/NotificationToast';
import { formatETB } from '../utils/formatCurrency';

const DISH_DIRECTORY = [
  { id: "dish-1", name: "Special Shekla Tibs" },
  { id: "dish-2", name: "Deluxe Beyaynetu Platter" },
  { id: "dish-3", name: "Awaze Tibs" },
  { id: "dish-4", name: "Derek Tibs" },
  { id: "dish-5", name: "Special Doro Wot" },
  { id: "dish-6", name: "Tegabino Shiro" },
  { id: "dish-7", name: "Kitfo Special" },
  { id: "dish-8", name: "Fresh Spiced Honey Wine" },
  { id: "dish-9", name: "Addis Spiced Herbal Tea" }
];

// Extracted helper functions resolving javascript:S3358
function getOrderCardBorder(status) {
  if (status === 'pending') {
    return 'border-amber-500/60 ring-1 ring-amber-500/20';
  }
  if (status === 'cooking') {
    return 'border-orange/60';
  }
  return 'border-neutral-800';
}

function getOrderButtonClass(status) {
  if (status === 'pending') {
    return 'bg-amber-600 hover:bg-amber-500 text-white';
  }
  if (status === 'cooking') {
    return 'bg-orange hover:bg-orange-dark text-white';
  }
  return 'bg-emerald-600 hover:bg-emerald-500 text-white';
}

function getOrderButtonLabel(status) {
  if (status === 'pending') return 'Accept Ticket';
  if (status === 'cooking') return 'Mark Ready';
  if (status === 'ready') return 'Hand to Rider';
  return 'Completed';
}

export default function AdminDashboardScreen() {
  const { 
    orders, 
    kitchenBusy, 
    toggleKitchenBusy, 
    advanceOrderStatus, 
    cancelOrder, 
    stockStatus, 
    toggleStock 
  } = useOrder();

  const [activeTab, setActiveTab] = useState('all');
  const [activeTicket, setActiveTicket] = useState(null);
  const [filterQuery, setFilterQuery] = useState('');
  const [activeSection, setActiveSection] = useState('overview');

  const handleSidebarNavigation = (section) => {
    setActiveSection(section);

    if (section === 'kitchen') {
      toggleKitchenBusy();
      return;
    }

    document.getElementById(`admin-${section}`)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  };

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const matchesTab = activeTab === 'all' || o.status === activeTab;
      const matchesSearch = !filterQuery.trim() || 
        o.id.toLowerCase().includes(filterQuery.toLowerCase()) ||
        o.customer.toLowerCase().includes(filterQuery.toLowerCase());
      return matchesTab && matchesSearch;
    });
  }, [orders, activeTab, filterQuery]);

  const metrics = useMemo(() => {
    const totalSales = orders.reduce((sum, o) => sum + o.total, 48250);
    const activeCooking = orders.filter((o) => o.status === 'cooking').length;
    const pendingTickets = orders.filter((o) => o.status === 'pending').length;
    const deliveredOrders = orders.filter((o) => o.status === 'delivered').length;
    const cancelledOrders = orders.filter((o) => o.status === 'cancelled').length;
    const averageOrder = orders.length ? orders.reduce((sum, o) => sum + o.total, 0) / orders.length : 0;
    const availableDishes = DISH_DIRECTORY.filter((dish) => stockStatus[dish.id] !== false).length;
    const stockRate = Math.round((availableDishes / DISH_DIRECTORY.length) * 100);
    const completionRate = orders.length ? Math.round((deliveredOrders / orders.length) * 100) : 0;
    return { totalSales, activeCooking, pendingTickets, deliveredOrders, cancelledOrders, averageOrder, availableDishes, stockRate, completionRate };
  }, [orders, stockStatus]);

  return (
    <div className="min-h-screen bg-[#e4ddd3] text-ink font-sans antialiased">
      <NotificationToast />

      <div className="mx-auto flex max-w-[1500px] flex-col gap-6 p-4 lg:flex-row lg:gap-6 lg:p-8">
        <aside className="flex w-full shrink-0 flex-col rounded-3xl border border-stone-300 bg-[#d8d0c5] p-4 text-stone-900 shadow-[0_18px_45px_rgba(60,48,38,0.12)] lg:sticky lg:top-8 lg:h-[calc(100vh-4rem)] lg:w-60">
          <div className="flex items-center gap-3 border-b border-stone-400/50 px-2 pb-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-stone-800 text-sm font-black text-white shadow-sm">
              GB
            </div>
            <div>
              <p className="text-sm font-black tracking-wide">Gursha Bites</p>
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-600">Operations</p>
            </div>
          </div>

          <nav className="mt-6 space-y-1" aria-label="Admin sections">
            {[
              { id: 'overview', label: 'Overview', icon: LayoutDashboard },
              { id: 'tickets', label: 'Live tickets', icon: ClipboardList },
              { id: 'stock', label: 'Stock control', icon: PackageCheck },
              { id: 'kitchen', label: kitchenBusy ? 'Peak rush enabled' : 'Kitchen mode', icon: Settings }
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => handleSidebarNavigation(id)}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-bold transition ${
                  activeSection === id
                    ? 'bg-stone-800 text-white shadow-sm'
                    : 'text-stone-700 hover:bg-stone-200/70 hover:text-stone-950'
                }`}
              >
                <Icon className="h-4 w-4" /> {label}
              </button>
            ))}
          </nav>

          <div className="mt-auto border-t border-stone-400/50 pt-4">
            <Link to="/" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-bold text-stone-700 transition hover:bg-stone-200/70 hover:text-stone-950">
              <ArrowLeft className="h-4 w-4" /> Return to app
            </Link>
          </div>
        </aside>

        <main className="min-w-0 flex-1 space-y-6">
        <header className="flex items-center justify-between rounded-2xl border border-stone-200 bg-[#fffdf9] p-4 shadow-[0_10px_30px_rgba(60,48,38,0.06)]">
          <div className="flex items-center gap-4">
            <Link 
              to="/" 
              className="rounded-xl bg-[#eee8df] p-2.5 text-stone-600 transition hover:bg-stone-200"
              title="Return to Customer App"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className="w-10 h-10 rounded-xl bg-orange flex items-center justify-center text-white font-black text-sm shadow">
              GB
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-black tracking-wide text-ink">
                  Gursha Bites KDS Terminal
                </h1>
                <span className="rounded border border-emerald-600/20 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                  LIVE #04 BOLE
                </span>
              </div>
              <p className="text-xs text-muted">Desktop Dispatch & Range Pipeline</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleKitchenBusy}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition border ${
                kitchenBusy 
                  ? 'bg-rose-500/20 border-rose-500 text-rose-400 animate-pulse' 
                  : 'bg-[#eee8df] border-stone-300 text-stone-600 hover:text-ink'
              }`}
            >
              <Power className="w-3.5 h-3.5" />
              {kitchenBusy ? 'Peak Rush (Throttled)' : 'Normal Kitchen Cadence'}
            </button>
            
            <button 
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-xl bg-[#eee8df] p-2.5 text-stone-600 transition hover:bg-stone-200"
              title="Refresh"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </header>

        <section id="admin-overview" className="grid grid-cols-1 scroll-mt-8 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-stone-200 bg-[#fffdf9] p-5 shadow-[0_10px_30px_rgba(60,48,38,0.05)]">
            <span className="flex items-center gap-2 text-xs font-bold text-muted">
              <DollarSign className="w-4 h-4 text-emerald-400" /> Today's Gross Intake
            </span>
            <div className="mt-1.5 text-2xl font-black text-ink">
              {formatETB(metrics.totalSales)}
            </div>
          </div>

          <div className="rounded-2xl border border-stone-200 bg-[#fffdf9] p-5 shadow-[0_10px_30px_rgba(60,48,38,0.05)]">
            <span className="flex items-center gap-2 text-xs font-bold text-muted">
              <AlertTriangle className="w-4 h-4 text-amber-400" /> Pending Incoming
            </span>
            <div className="mt-1.5 text-2xl font-black text-orange">
              {metrics.pendingTickets} <span className="text-xs font-semibold text-muted">Tickets</span>
            </div>
          </div>

          <div className="rounded-2xl border border-stone-200 bg-[#fffdf9] p-5 shadow-[0_10px_30px_rgba(60,48,38,0.05)]">
            <span className="flex items-center gap-2 text-xs font-bold text-muted">
              <Flame className="w-4 h-4 text-orange" /> Active on Stove
            </span>
            <div className="mt-1.5 text-2xl font-black text-orange">
              {metrics.activeCooking} <span className="text-xs font-semibold text-muted">Pots Sizzling</span>
            </div>
          </div>

          <div className="rounded-2xl border border-stone-200 bg-[#fffdf9] p-5 shadow-[0_10px_30px_rgba(60,48,38,0.05)]">
            <span className="flex items-center gap-2 text-xs font-bold text-muted">
              <Clock className="w-4 h-4 text-sky-400" /> Target Prep Time
            </span>
            <div className="mt-1.5 text-2xl font-black text-ink">
              &le; 22 <span className="text-xs font-semibold text-muted">min</span>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4 scroll-mt-8 md:grid-cols-2 xl:grid-cols-3" aria-label="Management analysis report">
          <div className="rounded-2xl border border-stone-300 bg-[#f7f4ee] p-5 shadow-[0_10px_30px_rgba(42,37,32,0.06)]">
            <div className="flex items-start justify-between">
              <div>
                <p className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.12em] text-stone-500"><BarChart3 className="h-4 w-4 text-stone-700" /> Management report</p>
                <h2 className="mt-2 text-lg font-black text-stone-900">Fulfillment health</h2>
              </div>
              <TrendingUp className="h-5 w-5 text-stone-600" />
            </div>
            <div className="mt-5 space-y-3">
              <div className="flex items-center justify-between text-xs"><span className="text-stone-500">Delivered orders</span><strong className="text-stone-900">{metrics.deliveredOrders}</strong></div>
              <div className="h-2 overflow-hidden rounded-full bg-stone-200"><div className="h-full rounded-full bg-stone-700 transition-all" style={{ width: `${metrics.completionRate}%` }} /></div>
              <div className="flex items-center justify-between text-[11px] text-stone-500"><span>{metrics.completionRate}% completion rate</span><span>{metrics.cancelledOrders} cancelled</span></div>
            </div>
          </div>

          <div className="rounded-2xl border border-stone-300 bg-[#f7f4ee] p-5 shadow-[0_10px_30px_rgba(42,37,32,0.06)]">
            <p className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.12em] text-stone-500"><DollarSign className="h-4 w-4 text-stone-700" /> Revenue analysis</p>
            <h2 className="mt-2 text-lg font-black text-stone-900">Average order value</h2>
            <p className="mt-4 text-3xl font-black text-stone-800">{formatETB(metrics.averageOrder)}</p>
            <p className="mt-2 text-xs text-stone-500">Across {orders.length} recorded order{orders.length === 1 ? '' : 's'}</p>
          </div>

          <div className="rounded-2xl border border-stone-300 bg-[#f7f4ee] p-5 shadow-[0_10px_30px_rgba(42,37,32,0.06)]">
            <p className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.12em] text-stone-500"><PackageCheck className="h-4 w-4 text-stone-700" /> Inventory analysis</p>
            <h2 className="mt-2 text-lg font-black text-stone-900">Menu availability</h2>
            <div className="mt-4 flex items-end justify-between"><p className="text-3xl font-black text-stone-800">{metrics.stockRate}%</p><span className="flex items-center gap-1 text-xs font-bold text-stone-600"><CheckCircle2 className="h-4 w-4" /> {metrics.availableDishes} available</span></div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-stone-200"><div className="h-full rounded-full bg-stone-700 transition-all" style={{ width: `${metrics.stockRate}%` }} /></div>
          </div>
        </section>

        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6 items-start">
          <section id="admin-tickets" className="scroll-mt-8 space-y-4 xl:col-span-3">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-[#fffdf9] p-3 shadow-[0_10px_30px_rgba(60,48,38,0.05)]">
              <div className="flex gap-1.5">
                {[
                  { id: 'all', label: 'All Live Tickets' },
                  { id: 'pending', label: 'Incoming' },
                  { id: 'cooking', label: 'On Stove' },
                  { id: 'ready', label: 'Ready for Pack' }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition ${
                      activeTab === tab.id
                        ? 'bg-orange text-white shadow-sm'
                        : 'text-muted hover:bg-[#eee8df] hover:text-ink'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="relative flex items-center">
                <Search className="absolute left-3 h-3.5 w-3.5 text-stone-400" />
                <input
                  type="text"
                  placeholder="Filter ticket or customer..."
                  value={filterQuery}
                  onChange={(e) => setFilterQuery(e.target.value)}
                  className="rounded-xl border border-stone-300 bg-[#f7f4ee] py-1.5 pl-8 pr-3 text-xs text-ink outline-none placeholder:text-stone-400 focus:border-orange"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredOrders.map((order) => (
                <article
                  key={order.id}
                  className={`flex flex-col justify-between overflow-hidden rounded-2xl border bg-[#fffdf9] shadow-[0_12px_30px_rgba(60,48,38,0.06)] transition-all ${getOrderCardBorder(order.status)}`}
                >
                  <div className="flex items-center justify-between border-b border-stone-200 bg-[#f7f4ee] p-4">
                    <div>
                      <span className="text-sm font-black text-ink">#{order.id}</span>
                      <span className="ml-2 text-xs text-muted">({order.type})</span>
                    </div>
                    <div className="flex items-center gap-1 text-xs font-mono">
                      <Clock className="h-3.5 w-3.5 text-muted" />
                      <span className={order.minutesElapsed > 15 ? 'font-bold text-rose-600' : 'text-stone-600'}>
                        {order.minutesElapsed}m
                      </span>
                    </div>
                  </div>

                  <div className="p-4 space-y-3 flex-1">
                    <div className="space-y-2">
                      {order.items.map((it) => (
                        <div key={`${order.id}-${it.name}-${it.spice}`} className="text-xs">
                          <div className="flex justify-between font-bold text-stone-700">
                            <span>{it.qty}x {it.name}</span>
                            <span className="text-[10px] text-muted">[{it.spice}]</span>
                          </div>
                          {it.notes && (
                            <p className="mt-0.5 border-l-2 border-orange/40 pl-3 text-[11px] italic text-orange/80">
                              {it.notes}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center justify-between border-t border-stone-200 pt-3 text-xs text-muted">
                      <span>{order.customer}</span>
                      <span className="font-bold text-ink">{formatETB(order.total)} ({order.paymentMethod})</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 border-t border-stone-200 bg-[#f7f4ee] p-3">
                    <button
                      type="button"
                      onClick={() => setActiveTicket(order)}
                      className="rounded-xl bg-[#eee8df] p-2.5 text-stone-600 transition hover:bg-stone-200"
                      title="Print Slip"
                    >
                      <Printer className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => advanceOrderStatus(order.id)}
                      className={`flex-1 py-2 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition ${getOrderButtonClass(order.status)}`}
                    >
                      {getOrderButtonLabel(order.status)}
                    </button>

                    <button
                      type="button"
                      onClick={() => cancelOrder(order.id)}
                      className="p-2.5 rounded-xl hover:bg-rose-500/20 text-neutral-500 hover:text-rose-400 transition"
                      title="Void"
                    >
                      <XCircle className="w-4 h-4" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <aside id="admin-stock" className="scroll-mt-8 space-y-5">
            <div className="space-y-4 rounded-2xl border border-stone-200 bg-[#fffdf9] p-5 shadow-[0_12px_30px_rgba(60,48,38,0.06)]">
              <h2 className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-stone-700">
                <ChefHat className="w-4 h-4 text-orange" /> Kitchen 86 (Stock Out)
              </h2>
              <p className="text-xs leading-relaxed text-muted">
                Items marked &quot;Sold Out&quot; are instantly grayed out on the mobile menu.
              </p>

              <div className="space-y-2 pt-1 max-h-[380px] overflow-y-auto pr-1">
                {DISH_DIRECTORY.map((dish) => {
                  const inStock = stockStatus[dish.id] !== false;
                  return (
                    <div key={dish.id} className="flex items-center justify-between border-b border-stone-200/70 py-1.5 text-xs last:border-0">
                      <span className={`font-semibold ${inStock ? 'text-stone-700' : 'text-stone-400 line-through'}`}>
                        {dish.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleStock(dish.id, dish.name)}
                        className={`px-3 py-1 rounded-xl text-[10px] font-bold border transition ${
                          inStock 
                            ? 'bg-[#eee8df] border-stone-300 text-stone-600 hover:border-orange'
                            : 'bg-rose-500/20 border-rose-500/40 text-rose-400'
                        }`}
                      >
                        {inStock ? 'Available' : 'Sold Out (86)'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {activeTicket && (
              <div className="space-y-3 rounded-2xl border border-stone-300 bg-white p-5 font-mono text-xs text-stone-900 shadow-2xl">
                <div className="flex justify-between items-center border-b border-dashed border-neutral-400 pb-2">
                  <span className="font-bold uppercase tracking-wider">KOT TICKET PREVIEW</span>
                  <button
                    type="button"
                    onClick={() => setActiveTicket(null)}
                    className="text-neutral-400 hover:text-black font-sans font-bold text-sm"
                  >
                    ✕
                  </button>
                </div>
                <div className="leading-tight text-[11px]">
                  <p className="font-black text-sm">GURSHA BITES - BOLE #04</p>
                  <p>Ticket: #{activeTicket.id} ({activeTicket.type})</p>
                  <p>Customer: {activeTicket.customer}</p>
                  <p>Time: {activeTicket.timestamp}</p>
                </div>
                <div className="border-t border-b border-dashed border-neutral-400 py-2 space-y-1">
                  {activeTicket.items.map((it) => (
                    <div key={`${activeTicket.id}-${it.name}-${it.spice}`} className="flex justify-between text-[11px]">
                      <span>{it.qty}x {it.name}</span>
                      <span>[{it.spice}]</span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between font-bold text-xs pt-1">
                  <span>Total Due:</span>
                  <span>{formatETB(activeTicket.total)}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    window.print();
                    setActiveTicket(null);
                  }}
                  className="w-full bg-ink hover:bg-orange text-white font-sans py-2.5 rounded-xl text-xs font-black transition shadow"
                >
                  Send to 80mm ESC/POS Printer
                </button>
              </div>
            )}
          </aside>
        </div>
        </main>
      </div>
    </div>
  );
}