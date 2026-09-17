import { useState } from 'react';
import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import Navbar from './components/Navbar';
import BottomNav from './components/BottomNav';
import HomeScreen from './screens/HomeScreen';
import MenuScreen from './screens/MenuScreen';
import DishDetailScreen from './screens/DishDetailScreen';
import CartScreen from './screens/CartScreen';
import CheckoutScreen from './screens/CheckoutScreen';
import FavoritesScreen from './screens/FavoritesScreen';
import OrdersScreen from './screens/OrdersScreen';
import LoginScreen from './screens/LoginScreen';
import AdminDashboardScreen from './screens/AdminDashboardScreen';

function getNotificationTitleColor(isUnread, isDark) {
  if (isUnread) return 'text-orange';
  return isDark ? 'text-cream' : 'text-ink';
}

function AppLayout({
  isDarkMode,
  setIsDarkMode,
  fulfillmentMode,
  setFulfillmentMode,
  notifications,
  unreadCount,
  markAllNotificationsRead,
  isNotificationOpen,
  setIsNotificationOpen,
  isRatingOpen,
  setIsRatingOpen,
  ratingValue,
  setRatingValue
}) {
  return (
    <div
      className={`min-h-screen transition-colors duration-300 flex items-center justify-center sm:p-4 ${
        isDarkMode ? 'bg-[#121917]' : 'bg-cream'
      }`}
    >
      <div
        className={`w-full sm:max-w-[430px] min-h-screen sm:min-h-[890px] sm:rounded-[44px] sm:shadow-2xl border-0 sm:border-[8px] sm:border-ink overflow-hidden flex flex-col relative transition-colors duration-300 ${
          isDarkMode ? 'bg-[#1a2320] text-cream' : 'bg-[#fbf9f5] text-ink'
        }`}
      >
        {/* Quick Access Top Bar */}
        <header
          className={`px-4 pt-3 pb-2 border-b transition-colors flex items-center justify-between text-xs font-bold ${
            isDarkMode ? 'border-white/10 bg-[#161e1b]' : 'border-brandBorder bg-white/70 backdrop-blur-sm'
          }`}
        >
          {/* Delivery vs Takeaway Segmented Toggle */}
          <div
            className={`p-0.5 rounded-full flex items-center border transition-colors ${
              isDarkMode ? 'bg-black/30 border-white/10' : 'bg-cream-dark border-brandBorder'
            }`}
          >
            <button
              type="button"
              onClick={() => setFulfillmentMode('delivery')}
              className={`px-3 py-1 rounded-full text-[11px] font-bold transition ${
                fulfillmentMode === 'delivery'
                  ? 'bg-orange text-white shadow-sm'
                  : 'text-muted hover:text-ink'
              }`}
            >
              🚴 Delivery
            </button>
            <button
              type="button"
              onClick={() => setFulfillmentMode('takeaway')}
              className={`px-3 py-1 rounded-full text-[11px] font-bold transition ${
                fulfillmentMode === 'takeaway'
                  ? 'bg-orange text-white shadow-sm'
                  : 'text-muted hover:text-ink'
              }`}
            >
              🛍️ Takeaway
            </button>
          </div>

          {/* Action Buttons: Dark Mode, Notifications, Rating */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsRatingOpen(true)}
              className={`p-1.5 rounded-xl border transition ${
                isDarkMode
                  ? 'bg-white/5 border-white/10 text-gold hover:bg-white/10'
                  : 'bg-white border-brandBorder text-gold hover:bg-cream'
              }`}
              title="Rate your experience"
            >
              ★
            </button>

            <button
              type="button"
              onClick={() => setIsNotificationOpen(!isNotificationOpen)}
              className={`p-1.5 rounded-xl border relative transition ${
                isDarkMode
                  ? 'bg-white/5 border-white/10 text-cream hover:bg-white/10'
                  : 'bg-white border-brandBorder text-ink hover:bg-cream'
              }`}
              title="Notifications"
            >
              🔔
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-orange text-white rounded-full text-[9px] flex items-center justify-center font-extrabold animate-pulse">
                  {unreadCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsDarkMode(!isDarkMode)}
              className={`p-1.5 rounded-xl border transition ${
                isDarkMode
                  ? 'bg-white/5 border-white/10 text-gold hover:bg-white/10'
                  : 'bg-white border-brandBorder text-ink hover:bg-cream'
              }`}
              title="Toggle theme"
            >
              {isDarkMode ? '☀️' : '🌙'}
            </button>
          </div>
        </header>

        {/* Notification Drawer Modal */}
        {isNotificationOpen && (
          <section
            className={`absolute top-14 inset-x-3 z-50 p-4 rounded-2xl shadow-2xl border transition-all ${
              isDarkMode ? 'bg-[#18211e] border-white/10 text-cream' : 'bg-white border-brandBorder text-ink'
            }`}
          >
            <div className="flex items-center justify-between pb-2 border-b border-brandBorder">
              <span className="font-extrabold text-xs tracking-wider uppercase">Order Notifications</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={markAllNotificationsRead}
                  className="text-[10px] text-orange font-bold hover:underline"
                >
                  Mark read
                </button>
                <button
                  type="button"
                  onClick={() => setIsNotificationOpen(false)}
                  className="text-muted text-xs hover:text-ink font-bold"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="mt-2 space-y-2 max-h-48 overflow-y-auto divide-y divide-brandBorder">
              {notifications.map((n) => (
                <div key={n.id} className="pt-2 text-xs">
                  <div className="flex items-center justify-between">
                    <strong className={getNotificationTitleColor(n.unread, isDarkMode)}>
                      {n.title}
                    </strong>
                    <span className="text-[10px] text-muted">{n.time}</span>
                  </div>
                  <p className="text-[11px] text-muted mt-0.5">{n.desc}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Global Rating Modal */}
        {isRatingOpen && (
          <div className="absolute inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div
              className={`w-full max-w-[320px] p-5 rounded-3xl shadow-2xl border text-center space-y-4 ${
                isDarkMode ? 'bg-[#18211e] border-white/10 text-cream' : 'bg-white border-brandBorder text-ink'
              }`}
            >
              <div className="w-12 h-12 mx-auto rounded-2xl bg-orange text-white flex items-center justify-center text-xl font-black">
                AE
              </div>
              <div>
                <h3 className="font-extrabold text-base">Rate Addis Eats</h3>
                <p className="text-xs text-muted mt-1">How was your Gursha experience today?</p>
              </div>

              <div className="flex justify-center gap-2 text-2xl cursor-pointer">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRatingValue(star)}
                    className={`transition active:scale-125 ${
                      star <= ratingValue ? 'text-gold' : 'text-stone-300'
                    }`}
                  >
                    ★
                  </button>
                ))}
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsRatingOpen(false)}
                  className="flex-1 py-2 text-xs font-bold rounded-xl border border-brandBorder text-muted hover:bg-cream/20"
                >
                  Skip
                </button>
                <button
                  type="button"
                  onClick={() => setIsRatingOpen(false)}
                  className="flex-1 py-2 text-xs font-bold rounded-xl bg-orange hover:bg-orange-dark text-white shadow-sm"
                >
                  Submit
                </button>
              </div>
            </div>
          </div>
        )}

        <Navbar />

        <main className="flex-1 overflow-y-auto px-4 pt-3">
          <Outlet
            context={{
              isDarkMode,
              fulfillmentMode,
              ratingValue
            }}
          />
        </main>

        <BottomNav />
      </div>
    </div>
  );
}

export default function App() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [fulfillmentMode, setFulfillmentMode] = useState('delivery');
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isRatingOpen, setIsRatingOpen] = useState(false);
  const [ratingValue, setRatingValue] = useState(5);

  const [notifications, setNotifications] = useState([
    {
      id: 1,
      title: 'Order Confirmed! 🍲',
      desc: 'Bole Kitchen accepted your Special Doro Wot order.',
      time: '2m ago',
      unread: true
    },
    {
      id: 2,
      title: 'Courier Assigned 🚴',
      desc: 'Driver Abebe is on his way with your meal.',
      time: '12m ago',
      unread: true
    },
    {
      id: 3,
      title: 'Flash Fasting Deal ✨',
      desc: 'Get 15% off Beyeaynetu combo with Telebirr.',
      time: '1h ago',
      unread: false
    }
  ]);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((item) => ({ ...item, unread: false })));
  };

  return (
    <Routes>
      <Route
        element={
          <AppLayout
            isDarkMode={isDarkMode}
            setIsDarkMode={setIsDarkMode}
            fulfillmentMode={fulfillmentMode}
            setFulfillmentMode={setFulfillmentMode}
            notifications={notifications}
            unreadCount={unreadCount}
            markAllNotificationsRead={markAllNotificationsRead}
            isNotificationOpen={isNotificationOpen}
            setIsNotificationOpen={setIsNotificationOpen}
            isRatingOpen={isRatingOpen}
            setIsRatingOpen={setIsRatingOpen}
            ratingValue={ratingValue}
            setRatingValue={setRatingValue}
          />
        }
      >
        <Route path="/" element={<HomeScreen />} />
        <Route path="/menu" element={<MenuScreen />} />
        <Route path="/menu/:id" element={<DishDetailScreen />} />
        <Route path="/cart" element={<CartScreen />} />
        <Route path="/checkout" element={<CheckoutScreen />} />
        <Route path="/favorites" element={<FavoritesScreen />} />
        <Route path="/orders" element={<OrdersScreen />} />
        <Route path="/login" element={<LoginScreen />} />
      </Route>

      <Route path="/admin" element={<AdminDashboardScreen />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}