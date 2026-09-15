import { Bell, ChevronDown } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 bg-[#fbf9f5]/90 backdrop-blur-md px-4 py-3 border-b border-ink/5">
      <div className="max-w-md mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-orange/10 flex items-center justify-center text-orange font-bold text-xs">
            AE
          </div>
          <div>
            <div className="text-[10px] font-bold tracking-wider text-muted uppercase">Deliver To</div>
            <button type="button" className="flex items-center gap-1 text-sm font-black text-ink">
              Bole, Addis Ababa <ChevronDown className="w-3.5 h-3.5 text-orange" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            aria-label="Notifications"
            className="relative w-9 h-9 grid place-items-center rounded-full bg-white border border-brandBorder text-ink"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-orange" />
          </button>
          <Link to="/admin" title="Switch to Merchant Admin">
            <img
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80"
              alt="Profile"
              className="w-9 h-9 rounded-full object-cover ring-2 ring-orange/30"
            />
          </Link>
        </div>
      </div>
    </header>
  );
}