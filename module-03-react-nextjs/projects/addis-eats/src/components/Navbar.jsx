import BrandLogo from './BrandLogo.jsx';
import { NavLink, useNavigate } from 'react-router-dom';

export default function Navbar({ cartCount = 0 }) {
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-40 border-b border-[#263e63] bg-[#12213a]/98 text-white shadow-[0_8px_20px_rgba(18,33,58,0.18)] backdrop-blur">
      <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="flex items-center gap-2 font-black text-xl tracking-tight focus:outline-none"
        >
          <BrandLogo light />
        </button>

        <nav className="hidden sm:flex items-center gap-6 text-sm font-medium text-[#c8d3e5]">
          <NavLink to="/" className={({ isActive }) => `transition hover:text-orange ${isActive ? 'text-orange' : ''}`}>
            Home
          </NavLink>
          <NavLink to="/menu" className={({ isActive }) => `transition hover:text-orange ${isActive ? 'text-orange' : ''}`}>
            Menu
          </NavLink>
          <NavLink to="/admin" className={({ isActive }) => `transition hover:text-orange ${isActive ? 'text-orange' : ''}`}>
            Admin
          </NavLink>
        </nav>

        <button
          type="button"
          onClick={() => navigate('/cart')}
          className="rounded-full border border-orange/25 bg-orange/10 px-3 py-1 text-xs font-semibold text-orange transition hover:bg-orange hover:text-white"
        >
            Cart ({cartCount})
        </button>
      </div>
    </header>
  );
}