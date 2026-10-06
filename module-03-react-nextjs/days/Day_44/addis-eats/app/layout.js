import Link from 'next/link';
import './globals.css';
import { getSession } from '@/lib/session';
import CartLink from '@/components/CartLink';
import AuthControl from '@/components/AuthControl';

export const metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || 'https://addiseats.com'
  ),
  title: {
    default: 'Addis Eats | Authentic Ethiopian Food & Fast Delivery',
    template: '%s | Addis Eats',
  },
  description:
    'Order your favorite traditional Ethiopian dishes online with live order tracking.',
  openGraph: {
    siteName: 'Addis Eats',
    type: 'website',
    locale: 'en_US',
  },
};

export default async function RootLayout({ children }) {
  const session = await getSession();

  return (
    <html lang="en" suppressHydrationWarning>
      <body style={styles.body} suppressHydrationWarning>
        <header style={styles.header}>
          <div style={styles.navContainer}>
            {/* Left: Brand Logo */}
            <Link href="/" style={styles.brand}>
              <span style={{ fontSize: '1.4rem' }}>🍲</span> Addis Eats
            </Link>

            {/* Right: Public Links + Authenticated Section */}
            <nav style={styles.rightNav}>
              {/* Public: Always visible */}
              <Link href="/menu" style={styles.link}>
                Menu
              </Link>
              <CartLink />

              {/* Authenticated Only: Checkout & Orders */}
              {session && (
                <>
                  <Link href="/checkout" style={styles.link}>
                    Checkout
                  </Link>
                  <Link href="/orders" style={styles.link}>
                    Orders
                  </Link>
                </>
              )}

              {/* Staff / Kitchen Links */}
              {session?.role === 'staff' && (
                <>
                  <Link href="/kitchen" style={styles.staffBadgeLink}>
                    Kitchen Dashboard
                  </Link>
                  <Link href="/kitchen/menu" style={styles.staffBadgeLink}>
                    Menu Photos
                  </Link>
                </>
              )}

              {/* Sign In button / User info & Sign Out */}
              <AuthControl user={session} />
            </nav>
          </div>
        </header>

        <main style={styles.main}>{children}</main>

        <footer style={styles.footer}>
          <p>© {new Date().getFullYear()} Addis Eats. All rights reserved.</p>
        </footer>
      </body>
    </html>
  );
}

const styles = {
  body: {
    margin: 0,
    padding: 0,
    fontFamily:
      'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    backgroundColor: '#fffaf3',
    color: '#0f172a',
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
  },
  header: {
    backgroundColor: '#ffffff',
    borderBottom: '1px solid #e2e8f0',
    position: 'sticky',
    top: 0,
    zIndex: 50,
  },
  navContainer: {
    maxWidth: '1100px',
    margin: '0 auto',
    padding: '12px 20px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '16px',
  },
  brand: {
    fontSize: '1.25rem',
    fontWeight: '700',
    color: '#c2410c',
    textDecoration: 'none',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  rightNav: {
    display: 'flex',
    alignItems: 'center',
    gap: '18px',
  },
  link: {
    color: '#334155',
    textDecoration: 'none',
    fontSize: '0.95rem',
    fontWeight: '500',
  },
  staffBadgeLink: {
    color: '#9a3412',
    backgroundColor: '#fed7aa',
    padding: '4px 10px',
    borderRadius: '6px',
    textDecoration: 'none',
    fontSize: '0.85rem',
    fontWeight: '600',
  },
  main: {
    flex: '1',
    maxWidth: '1100px',
    width: '100%',
    margin: '0 auto',
    padding: '24px 20px',
    boxSizing: 'border-box',
  },
  footer: {
    backgroundColor: '#ffffff',
    borderTop: '1px solid #e2e8f0',
    textAlign: 'center',
    padding: '16px',
    fontSize: '0.85rem',
    color: '#94a3b8',
  },
};