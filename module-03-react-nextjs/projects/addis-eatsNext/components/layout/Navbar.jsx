'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { logout } from '@/actions/auth';
import { useCartStore } from '@/lib/cartStore';
import { useHydrated } from '@/lib/hooks/useHydrated';

const customerLinks = [
  { label: 'Home', href: '/' },
  { label: 'Menu', href: '/menu' },
  { label: 'Track order', href: '/track' },
  { label: 'My orders', href: '/orders' },
];

function NavigationLinks({ links, pathname, onNavigate, mobile = false }) {
  return links.map(({ label, href }) => {
    const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
    return (
      <Link
        key={href}
        href={href}
        onClick={onNavigate}
        aria-current={active ? 'page' : undefined}
        className={`inline-flex min-h-11 items-center rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700 ${
          active
            ? 'bg-orange-100 text-orange-800'
            : 'text-stone-700 hover:bg-orange-50 hover:text-orange-800'
        } ${mobile ? 'block w-full' : ''}`}
      >
        {label}
      </Link>
    );
  });
}

function CartLink({ count, mobile = false }) {
  return (
    <Link
      href="/cart"
      aria-label={`Cart, ${count} ${count === 1 ? 'item' : 'items'}`}
      className={`inline-flex items-center justify-center gap-2 rounded-full bg-orange-600 font-bold text-white shadow-sm transition-colors hover:bg-orange-700 focus-visible:outline-offset-4 ${
        mobile ? 'min-h-11 px-4 text-sm' : 'min-h-11 px-4 py-2.5 text-sm'
      }`}
    >
      <span>Cart</span>
      <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-white/20 px-1.5 text-xs tabular-nums">
        {count}
      </span>
    </Link>
  );
}

export default function Navbar({ session }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuButtonRef = useRef(null);
  const cartHydrated = useHydrated();
  const pathname = usePathname();
  const storedCartCount = useCartStore((state) => state.getTotalCount());
  const cartCount = cartHydrated ? storedCartCount : 0;
  const links = [
    ...customerLinks,
    ...(session?.role === 'staff'
      ? [
          { label: 'Dashboard', href: '/admin' },
          { label: 'Operations', href: '/admin/operations' },
          { label: 'Kitchen', href: '/kitchen' },
        ]
      : []),
  ];

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;

    function closeOnEscape(event) {
      if (event.key !== 'Escape') return;
      setMobileMenuOpen(false);
      menuButtonRef.current?.focus();
    }

    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [mobileMenuOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-white/95 shadow-[0_2px_12px_rgba(44,30,20,0.04)] backdrop-blur-xl">
      <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" aria-label="Addis Eats home" className="group flex shrink-0 items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-600 text-sm font-black tracking-tight text-white shadow-sm transition-transform group-hover:-rotate-3">
            AE
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-sm font-extrabold tracking-[0.12em] text-orange-800">ADDIS EATS</span>
            <span className="mt-1 text-[10px] font-medium text-stone-500">An Ethiopian table</span>
          </span>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
          <NavigationLinks links={links} pathname={pathname} />
        </nav>

        <div className="hidden shrink-0 items-center gap-3 lg:flex">
          {session ? (
            <>
              <span className="max-w-36 truncate text-sm font-medium text-stone-600" title={session.name}>
                Hi, {session.name.split(' ')[0]}
              </span>
              <form action={logout}>
                <button type="submit" className="min-h-11 rounded-lg px-3 py-2 text-sm font-semibold text-stone-600 transition-colors hover:bg-orange-50 hover:text-orange-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700">
                  Sign out
                </button>
              </form>
            </>
          ) : (
            <Link href="/signin" className="inline-flex min-h-11 items-center rounded-lg px-3 py-2 text-sm font-semibold text-stone-700 transition-colors hover:bg-orange-50 hover:text-orange-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700">
              Sign in
            </Link>
          )}
          <CartLink count={cartCount} />
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <CartLink count={cartCount} mobile />
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="flex min-h-11 min-w-11 items-center justify-center rounded-full border border-[var(--border)] text-xl text-stone-800 transition-colors hover:bg-orange-50 hover:text-orange-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700"
          >
            {mobileMenuOpen ? '×' : '☰'}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div id="mobile-navigation" className="border-t border-[var(--border)] bg-white px-4 pb-5 pt-3 shadow-lg lg:hidden sm:px-6">
          <nav aria-label="Mobile navigation" className="mx-auto flex max-w-7xl flex-col gap-1">
            <NavigationLinks
              links={links}
              pathname={pathname}
              mobile
              onNavigate={() => setMobileMenuOpen(false)}
            />
            {session ? (
              <div className="mt-2 flex items-center justify-between border-t border-[var(--border)] px-3 pt-4">
                <span className="max-w-[65%] truncate text-sm font-medium text-stone-600">Signed in as {session.name}</span>
                <form action={logout}>
                  <button type="submit" className="min-h-11 rounded-lg px-3 py-2 text-sm font-semibold text-orange-800 hover:bg-orange-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700">
                    Sign out
                  </button>
                </form>
              </div>
            ) : (
              <div className="mt-2 border-t border-[var(--border)] pt-4">
                <Link href="/signin" onClick={() => setMobileMenuOpen(false)} className="block w-full rounded-xl border border-[var(--border)] px-4 py-3 text-center text-sm font-semibold text-stone-800 hover:bg-orange-50">
                  Sign in
                </Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
