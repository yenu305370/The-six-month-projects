import { Home, BookOpen, Heart, ShoppingBag, ClipboardList } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useCartStore } from '../store/useCartStore';

export default function BottomNav() {
  const itemCount = useCartStore((state) => state.getItemCount());

  const navItems = [
    { label: 'Home', path: '/', icon: Home },
    { label: 'Menu', path: '/menu', icon: BookOpen },
    { label: 'Favorites', path: '/favorites', icon: Heart },
    { label: 'Cart', path: '/cart', icon: ShoppingBag, badge: itemCount },
    { label: 'Orders', path: '/orders', icon: ClipboardList },
  ];

  return (
    <nav
      aria-label="Bottom Navigation"
      className="fixed bottom-0 inset-x-0 z-50 bg-white/95 backdrop-blur-md border-t border-brandBorder px-3 py-1.5"
    >
      <div className="max-w-md mx-auto flex items-center justify-around">
        {navItems.map(({ label, path, icon: Icon, badge }) => (
          <NavLink
            key={label}
            to={path}
            className={({ isActive }) =>
              `relative flex flex-col items-center py-1 px-3 rounded-2xl transition-all ${
                isActive ? 'text-orange font-bold' : 'text-muted hover:text-ink font-medium'
              }`
            }
          >
            <div className="relative">
              <Icon className="w-5 h-5" />
              {Boolean(badge) && (
                <span className="absolute -top-1.5 -right-2 min-w-[17px] h-[17px] px-1 grid place-items-center bg-orange text-white text-[9px] font-extrabold rounded-full border border-white">
                  {badge}
                </span>
              )}
            </div>
            <span className="text-[10px] mt-0.5">{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}