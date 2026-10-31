'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import ThemeToggle from './ThemeToggle';
import NotificationCenter from './NotificationCenter';
import { useSession } from './Providers';

const NAV_DESCRIPTIONS = {
  '/': ['Home', 'Discover Sheggar Wheels and find your next ride.'],
  '/about': ['About Us', 'Learn how local car sharing works in Addis Ababa.'],
  '/blog': ['Blog', 'Read travel tips, guides, and luxury car stories.'],
  '/contact': ['Contact', 'Get help or send a message to our team.'],
  '/cars': ['Browse cars', 'Search cars by location, price, seats, and dates.'],
  '/signin': ['Sign in', 'Access bookings, listings, and account settings.'],
  '/signup': ['Create account', 'Join Sheggar Wheels as a renter or car owner.'],
  '/dashboard': ['My trips', 'View and manage your renter bookings.'],
  '/owner': ['Owner tools', 'Manage your listings, earnings, and booking requests.'],
  '/admin': ['Admin', 'Manage the Sheggar Wheels platform.'],
};

function Wheel() {
  return (
    <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <circle cx="16" cy="16" r="14" fill="none" stroke="#F2B52B" strokeWidth="3" />
      <circle cx="16" cy="16" r="4" fill="#F2B52B" />
      {[0, 72, 144, 216, 288].map((angle) => (
        <line key={angle} x1="16" y1="16" x2="16" y2="4.5" stroke="#F2B52B" strokeWidth="2" transform={`rotate(${angle} 16 16)`} />
      ))}
    </svg>
  );
}

export default function SiteHeader() {
  const pathname = usePathname() || '/';
  const { user } = useSession();
  const currentMatch = Object.keys(NAV_DESCRIPTIONS)
    .filter((href) => href === '/' ? pathname === '/' : pathname.startsWith(href))
    .sort((a, b) => b.length - a.length)[0];
  const [currentLabel, currentDescription] = currentMatch
    ? NAV_DESCRIPTIONS[currentMatch]
    : ['Explore', 'Browse cars, manage bookings, and share the road.'];

  return (
    <header className="site-header">
      <div className="container">
        <Link href="/" className="brand" aria-label="Sheggar Wheels home">
          <Wheel />
          Sheggar Wheels
        </Link>
        <nav id="main-nav" aria-label="Main" className="nav">
          {Object.entries(NAV_DESCRIPTIONS).map(([href, [label, description]]) => (
            <div className="nav-item" key={href}>
              <Link href={href} aria-label={`${label}: ${description}`} aria-current={(currentMatch === href ? 'page' : undefined)}>{label}</Link>
              <span className="nav-description" role="tooltip">
                <strong>{label}</strong>
                <span>{description}</span>
              </span>
            </div>
          ))}
          {user && (
            <div className="nav-item">
              <Link href={user.roles?.includes('admin') ? '/admin' : user.roles?.includes('owner') ? '/owner' : '/dashboard'}>
                {user.roles?.includes('admin') ? 'Admin' : user.roles?.includes('owner') ? 'Owner tools' : 'My trips'}
              </Link>
            </div>
          )}
          {!user && (
            <div className="nav-item">
              <Link href="/signup">Create account</Link>
            </div>
          )}
          <div className="nav-item nav-action-item">
            <Link className="btn btn-primary btn-sm" href="/signup?next=%2Fowner%2Fcars%2Fnew">List your car</Link>
          </div>
          <NotificationCenter />
          <ThemeToggle />
        </nav>
      </div>
      <div className="navbar-description" role="status">
        <div className="container">
          <strong>{currentLabel}</strong>
          <span>{currentDescription}</span>
        </div>
      </div>
    </header>
  );
}
