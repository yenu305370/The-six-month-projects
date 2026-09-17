import { useState } from 'react';
import { Link } from 'react-router-dom';

const INITIAL_ORDERS = [
  {
    id: 'AE-1082',
    customer: 'Bethlehem T.',
    paymentMethod: 'Telebirr Confirmed',
    status: 'Pending',
    items: [
      { id: 'item-1082-1', name: 'Special Doro Wot', qty: 1, price: 580 },
      { id: 'item-1082-2', name: 'Special Shekla Tibs', qty: 2, price: 450 }
    ],
    courier: 'Abebe K. (Assigned)',
    total: 1480.0
  },
  {
    id: 'AE-1083',
    customer: 'Dawit M.',
    paymentMethod: 'CBE Birr Confirmed',
    status: 'Cooking',
    items: [
      { id: 'item-1083-1', name: 'Special Kitfo', qty: 1, price: 620 },
      { id: 'item-1083-2', name: 'Ayeb & Gomen', qty: 1, price: 180 }
    ],
    courier: 'Finding Courier...',
    total: 800.0
  },
  {
    id: 'AE-1084',
    customer: 'Selamawit G.',
    paymentMethod: 'Telebirr Confirmed',
    status: 'Pending',
    items: [
      { id: 'item-1084-1', name: 'Shiro Tegabino', qty: 2, price: 220 },
      { id: 'item-1084-2', name: 'Fresh Injera (3x)', qty: 1, price: 60 }
    ],
    courier: 'Yared T. (Assigned)',
    total: 500.0
  }
];

const INITIAL_MENU_ITEMS = [
  { id: 1, name: 'Special Shekla Tibs', category: 'Meat Dishes', price: 450, available: true },
  { id: 2, name: 'Special Doro Wot', category: 'Traditional Stews', price: 580, available: true },
  { id: 3, name: 'Special Kitfo', category: 'Meat Dishes', price: 620, available: false },
  { id: 4, name: 'Shiro Tegabino', category: 'Fasting / Vegan', price: 220, available: true },
  { id: 5, name: 'Beyeaynetu (Fast Combo)', category: 'Fasting / Vegan', price: 280, available: true },
  { id: 6, name: 'Spriss Fresh Juice', category: 'Beverages', price: 120, available: true }
];

function getOrderStatusBadgeClass(status) {
  if (status === 'Pending') {
    return 'bg-gold/20 text-ink border border-gold/40';
  }
  if (status === 'Cooking') {
    return 'bg-orange/15 text-orange-dark border border-orange/30';
  }
  return 'bg-green/15 text-green-light border border-green/30';
}

function getHeaderTitle(activeTab) {
  if (activeTab === 'orders') {
    return 'Live Order Pipeline';
  }
  if (activeTab === 'inventory') {
    return 'Kitchen Menu Availability';
  }
  return 'Shift Performance';
}

export default function AdminDashboardScreen() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const [activeTab, setActiveTab] = useState('orders');
  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [menuItems, setMenuItems] = useState(INITIAL_MENU_ITEMS);
  const [acceptingOrders, setAcceptingOrders] = useState(true);
  const [printedKOT, setPrintedKOT] = useState(null);

  const handleLogin = (e) => {
    e.preventDefault();
    if (loginEmail.trim() === 'admin@addiseats.com' && loginPassword === 'admin123') {
      setIsAuthenticated(true);
      setLoginError('');
    } else {
      setLoginError('Invalid credentials. Use admin@addiseats.com / admin123');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setLoginPassword('');
  };

  const handleUpdateStatus = (orderId, nextStatus) => {
    setOrders((prev) =>
      prev.map((ord) => (ord.id === orderId ? { ...ord, status: nextStatus } : ord))
    );
  };

  const toggleItemAvailability = (itemId) => {
    setMenuItems((prev) =>
      prev.map((item) =>
        item.id === itemId ? { ...item, available: !item.available } : item
      )
    );
  };

  const handlePrintKOT = (order) => {
    setPrintedKOT(order);
    handleUpdateStatus(order.id, 'Cooking');
    setTimeout(() => setPrintedKOT(null), 2800);
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center p-4 font-sans text-ink">
        <div className="w-full max-w-md bg-white rounded-3xl p-8 shadow-xl border border-brandBorder">
          <div className="flex flex-col items-center mb-6">
            <div className="w-14 h-14 rounded-2xl bg-orange text-white flex items-center justify-center font-extrabold text-2xl shadow-sm mb-3">
              AE
            </div>
            <h1 className="text-2xl font-extrabold text-ink">Addis Eats Merchant</h1>
            <p className="text-xs text-muted font-medium">Bole Central Kitchen Terminal</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            {loginError && (
              <div className="p-3 bg-cream-dark border border-brandBorder rounded-xl text-orange-dark text-xs font-semibold">
                {loginError}
              </div>
            )}

            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-bold text-muted uppercase tracking-wider mb-1"
              >
                Manager Email
              </label>
              <input
                id="admin-email"
                type="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="admin@addiseats.com"
                required
                className="w-full px-4 py-3 rounded-xl border border-brandBorder bg-cream/30 text-ink text-sm focus:outline-none focus:border-orange focus:bg-white transition"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-bold text-muted uppercase tracking-wider mb-1"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full px-4 py-3 rounded-xl border border-brandBorder bg-cream/30 text-ink text-sm focus:outline-none focus:border-orange focus:bg-white transition"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 bg-orange hover:bg-orange-dark text-white font-bold rounded-xl transition shadow-sm active:scale-[0.98]"
            >
              Sign In to Terminal
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link to="/" className="text-xs font-semibold text-muted hover:text-ink transition">
              &larr; Return to Customer App
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const pendingCount = orders.filter((o) => o.status === 'Pending').length;

  return (
    <div className="min-h-screen bg-cream flex flex-col md:flex-row text-ink font-sans">
      {printedKOT && (
        <div className="fixed bottom-6 right-6 z-50 bg-ink text-cream px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border border-brandBorder animate-bounce">
          <span className="text-gold">🖨️</span>
          <div>
            <p className="font-bold text-sm text-white">Printing Kitchen Ticket (KOT)</p>
            <p className="text-xs text-cream/80">Ticket #{printedKOT.id} dispatched to kitchen</p>
          </div>
        </div>
      )}

      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-white border-r border-brandBorder flex flex-col shrink-0">
        <div className="p-6 border-b border-brandBorder flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-orange text-white flex items-center justify-center font-black text-lg shadow-sm">
            AE
          </div>
          <div>
            <h2 className="font-extrabold text-ink text-base leading-tight">Addis Eats</h2>
            <p className="text-xs text-muted font-medium">Bole Terminal #04</p>
          </div>
        </div>

        <nav className="p-4 space-y-1.5 flex-1">
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold transition ${
              activeTab === 'orders'
                ? 'bg-orange/10 text-orange'
                : 'text-muted hover:bg-cream hover:text-ink'
            }`}
          >
            <span className="flex items-center gap-3">
              <span>🧾</span> Live Orders
            </span>
            {pendingCount > 0 && (
              <span className="bg-orange text-white text-[10px] px-2 py-0.5 rounded-full font-bold">
                {pendingCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('inventory')}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold transition ${
              activeTab === 'inventory'
                ? 'bg-orange/10 text-orange'
                : 'text-muted hover:bg-cream hover:text-ink'
            }`}
          >
            <span className="flex items-center gap-3">
              <span>🥘</span> Kitchen Menu (86)
            </span>
            <span className="text-xs text-muted font-semibold">{menuItems.length}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('analytics')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition ${
              activeTab === 'analytics'
                ? 'bg-orange/10 text-orange'
                : 'text-muted hover:bg-cream hover:text-ink'
            }`}
          >
            <span>📊</span> Sales Reports
          </button>
        </nav>

        <div className="p-4 border-t border-brandBorder space-y-2">
          <Link
            to="/"
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-bold text-muted hover:bg-cream hover:text-ink rounded-xl transition"
          >
            &larr; View Customer App
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-bold text-orange hover:bg-cream-dark rounded-xl transition"
          >
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
        <div className="max-w-5xl mx-auto space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-brandBorder shadow-sm">
            <div>
              <h1 className="text-xl font-extrabold text-ink capitalize">
                {getHeaderTitle(activeTab)}
              </h1>
              <p className="text-xs text-muted font-medium">Bole Terminal Feed • Addis Ababa</p>
            </div>

            <button
              type="button"
              onClick={() => setAcceptingOrders(!acceptingOrders)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition border ${
                acceptingOrders
                  ? 'bg-green/10 text-green border-green/30 hover:bg-green/20'
                  : 'bg-orange/10 text-orange-dark border-orange/30 hover:bg-orange/20'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  acceptingOrders ? 'bg-green animate-pulse' : 'bg-orange-dark'
                }`}
              />
              {acceptingOrders ? 'Accepting Orders' : 'Store Paused'}
            </button>
          </div>

          {/* Orders Tab */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white p-5 rounded-2xl border border-brandBorder shadow-sm space-y-4 transition hover:border-muted"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span className="font-extrabold text-ink text-lg">#{order.id}</span>
                      <span className="text-xs px-2.5 py-1 rounded-full bg-cream-dark text-ink font-bold border border-brandBorder">
                        {order.paymentMethod}
                      </span>
                      <span
                        className={`text-xs px-2.5 py-1 rounded-full font-bold ${getOrderStatusBadgeClass(
                          order.status
                        )}`}
                      >
                        ● {order.status}
                      </span>
                    </div>
                    <span className="text-lg font-black text-ink">
                      ETB {order.total.toFixed(2)}
                    </span>
                  </div>

                  <div className="bg-cream/50 rounded-xl p-3.5 space-y-2 border border-brandBorder">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex justify-between text-sm text-ink font-medium">
                        <span>
                          {item.qty}x {item.name}
                        </span>
                        <span className="text-muted">ETB {(item.price * item.qty).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs font-medium text-muted border-t border-brandBorder">
                    <span>
                      Customer: <strong className="text-ink">{order.customer}</strong> • Courier: {order.courier}
                    </span>

                    <div className="flex items-center gap-2">
                      {order.status === 'Pending' && (
                        <button
                          type="button"
                          onClick={() => handlePrintKOT(order)}
                          className="px-4 py-2 bg-orange hover:bg-orange-dark text-white font-bold rounded-xl shadow-sm transition active:scale-95 flex items-center gap-1.5"
                        >
                          <span>🖨️</span> Accept &amp; Print KOT
                        </button>
                      )}
                      {order.status === 'Cooking' && (
                        <button
                          type="button"
                          onClick={() => handleUpdateStatus(order.id, 'In Transit')}
                          className="px-4 py-2 bg-green hover:bg-green-light text-white font-bold rounded-xl shadow-sm transition active:scale-95"
                        >
                          Hand over to Courier &rarr;
                        </button>
                      )}
                      {order.status === 'In Transit' && (
                        <button
                          type="button"
                          onClick={() => handleUpdateStatus(order.id, 'Delivered')}
                          className="px-4 py-2 bg-green-light hover:bg-green text-white font-bold rounded-xl shadow-sm transition active:scale-95"
                        >
                          Mark Delivered &#10003;
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setOrders((prev) => prev.filter((o) => o.id !== order.id))}
                        className="px-3 py-2 text-muted hover:text-orange font-bold rounded-xl hover:bg-cream transition"
                      >
                        Dismiss
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Inventory Tab */}
          {activeTab === 'inventory' && (
            <div className="bg-white rounded-2xl border border-brandBorder shadow-sm p-6 space-y-4">
              <div>
                <h3 className="text-base font-extrabold text-ink">Active Dishes Availability</h3>
                <p className="text-xs text-muted">Toggle off items that run out of ingredients during service.</p>
              </div>

              <div className="divide-y divide-brandBorder">
                {menuItems.map((item) => (
                  <div key={item.id} className="py-4 flex items-center justify-between gap-4">
                    <div>
                      <p className="font-bold text-ink text-sm">{item.name}</p>
                      <p className="text-xs text-muted">
                        {item.category} • ETB {item.price.toFixed(2)}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span
                        className={`text-xs px-2.5 py-1 rounded-full font-bold border ${
                          item.available
                            ? 'bg-green/10 text-green border-green/30'
                            : 'bg-cream-dark text-muted border-brandBorder'
                        }`}
                      >
                        {item.available ? 'In Stock' : "86'd (Sold Out)"}
                      </span>

                      <button
                        type="button"
                        onClick={() => toggleItemAvailability(item.id)}
                        className={`w-12 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-200 ${
                          item.available ? 'bg-green' : 'bg-muted/40'
                        }`}
                      >
                        <div
                          className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                            item.available ? 'translate-x-6' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Analytics Tab */}
          {activeTab === 'analytics' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-brandBorder shadow-sm">
                <span className="text-xs font-bold text-muted uppercase tracking-wider">Gross Sales</span>
                <div className="text-2xl font-black text-ink mt-1">ETB 48,250.00</div>
                <p className="text-xs font-bold text-green mt-1">+14.8% vs yesterday</p>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-brandBorder shadow-sm">
                <span className="text-xs font-bold text-muted uppercase tracking-wider">Avg Ticket Time</span>
                <div className="text-2xl font-black text-orange mt-1">22 min</div>
                <p className="text-xs text-muted mt-1">Target: &le; 25 min</p>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-brandBorder shadow-sm">
                <span className="text-xs font-bold text-muted uppercase tracking-wider">Shift Hero</span>
                <div className="text-2xl font-black text-ink mt-1 truncate">Shekla Tibs</div>
                <p className="text-xs text-muted mt-1">42 orders fulfilled</p>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}