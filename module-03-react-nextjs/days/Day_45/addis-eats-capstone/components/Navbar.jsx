'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Navbar({ cartCount = 0 }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  const navLinks = [
    { name: 'Home', href: '/' },
    { name: 'Menu', href: '/menu' },
    { name: 'My Orders', href: '/orders' },
    { name: 'Executive Admin', href: '/admin' },
  ];

  const isActive = (path) => pathname === path;

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80 shadow-sm">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <span className="w-10 h-10 rounded-xl bg-amber-500 text-white font-black text-xl flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
            AE
          </span>
          <div className="flex flex-col">
            <span className="font-black text-slate-900 text-lg tracking-tight group-hover:text-amber-600 transition-colors">
              ADDIS EATS
            </span>
            <span className="text-[10px] font-bold text-amber-600 uppercase tracking-widest -mt-1">
              Luxury Dining
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-1 bg-slate-100/80 p-1.5 rounded-2xl border border-slate-200/60">
          {navLinks.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-5 py-2 rounded-xl text-xs font-extrabold transition-all ${
                  active
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                }`}
              >
                {link.name}
              </Link>
            );
          })}
        </nav>

        {/* Right Utility Actions (Cart & Sign In) */}
        <div className="hidden md:flex items-center gap-3">
          <Link
            href="/menu"
            className="relative bg-amber-50 hover:bg-amber-100 border border-amber-200/80 text-amber-900 px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2"
          >
            <span>🛍 Bag</span>
            {cartCount > 0 && (
              <span className="bg-amber-500 text-white text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center shadow-sm">
                {cartCount}
              </span>
            )}
          </Link>

          <Link
            href="/signin"
            className="bg-slate-900 hover:bg-amber-500 text-white px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm active:scale-95"
          >
            Sign In
          </Link>
        </div>

        {/* Mobile Hamburger Toggle Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 rounded-xl text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
          aria-label="Toggle Navigation Menu"
        >
          {mobileMenuOpen ? (
            <span className="font-bold text-lg">✕</span>
          ) : (
            <span className="font-bold text-lg">☰</span>
          )}
        </button>
      </div>

      {/* Mobile Interactive Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-slate-200 p-6 space-y-4 shadow-xl animate-in slide-in-from-top duration-200">
          <nav className="flex flex-col space-y-2">
            {navLinks.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`px-4 py-3 rounded-xl text-sm font-bold transition-colors ${
                    active
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </nav>

          <div className="pt-4 border-t border-slate-100 flex flex-col gap-2">
            <Link
              href="/signin"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full text-center bg-slate-900 text-white font-bold py-3 rounded-xl text-xs"
            >
              Sign In
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}