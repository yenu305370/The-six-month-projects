import { NavLink } from 'react-router-dom';
import { BookOpen, Heart, Home, Package, Settings } from 'lucide-react';

const navItems = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/menu', label: 'Menu', icon: BookOpen },
  { to: '/favorites', label: 'Favorites', icon: Heart },
  { to: '/orders', label: 'Cart', icon: Package },
  { to: '/admin', label: 'Orders', icon: Settings },
];

export default function BottomNav({ currentPath = '/', cartCount = 0 }) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 px-3 pb-3 sm:px-4">
      <div className="mx-auto flex max-w-[430px] items-center justify-between rounded-[28px] border border-[#263e63] bg-[#12213a]/98 px-2 py-2 shadow-[0_-10px_30px_rgba(18,33,58,0.28)] backdrop-blur-xl">
        {navItems.map(({ to, label, icon: Icon }) => {
          const isActive = currentPath === to || (to === '/menu' && currentPath.startsWith('/menu'));

          return (
            <NavLink
              key={to}
              to={to}
              className={({ isActive: linkIsActive }) => {
                const active = linkIsActive || isActive;
                return `relative flex flex-1 flex-col items-center justify-center rounded-2xl px-2 py-2 text-[10px] font-extrabold transition-all duration-200 ${
                  active ? 'text-orange bg-orange/15' : 'text-[#c8d3e5]/75 hover:text-white'
                }`;
              }}
            >
              <Icon className="h-4 w-4" />
              <span className="mt-1">{label}</span>

              {to === '/orders' && cartCount > 0 && (
                <span className="absolute right-3 top-1.5 min-w-[16px] rounded-full bg-[#c85b2f] px-1 text-[9px] font-black text-white">
                  {cartCount}
                </span>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}