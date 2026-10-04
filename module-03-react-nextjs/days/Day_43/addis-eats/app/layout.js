import Link from 'next/link';
import './globals.css';
import { getSession } from '@/lib/session';

export const metadata = {
  title: 'Addis Eats | Authentic Ethiopian Food & Fast Delivery',
  description: 'Order your favorite traditional Ethiopian dishes online with live order tracking.',
};

function AuthControls({ session }) {
  if (!session) {
    return (
      <Link href="/signin" style={styles.signInBtn}>
        Sign In
      </Link>
    );
  }

  return (
    <div style={styles.authGroup}>
      <span style={styles.userInfo}>
        {session.email} <small style={styles.roleTag}>({session.role})</small>
      </span>
      <form action="/api/auth/signout" method="POST" style={{ margin: 0 }}>
        <button type="submit" style={styles.signOutBtn}>
          Sign Out
        </button>
      </form>
    </div>
  );
}

export default async function RootLayout({ children }) {
  const session = await getSession();

  return (
    <html lang="en" suppressHydrationWarning>
      <body style={styles.body} suppressHydrationWarning>
        <header style={styles.header}>
          <div style={styles.navContainer}>
            <Link href="/" style={styles.brand}>
              <span style={{ fontSize: '1.4rem' }}>🍲</span> Addis Eats
            </Link>

            <nav style={styles.navLinks}>
              <Link href="/menu" style={styles.link}>
                Menu
              </Link>

              {session && (
                <Link href="/checkout" style={styles.link}>
                  Checkout
                </Link>
              )}
              {session && (
                <Link href="/orders" style={styles.link}>
                  My Orders
                </Link>
              )}
              {session?.role === 'staff' && (
                <Link href="/kitchen" style={styles.staffBadgeLink}>
                  Kitchen Dashboard
                </Link>
              )}
              {session?.role === 'staff' && (
                <Link href="/kitchen/menu" style={styles.staffBadgeLink}>
                  Menu Photos
                </Link>
              )}
              <AuthControls session={session} />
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

// Inline styles for clean, zero-dependency presentation
const styles = {
  body: {
    margin: 0,
    padding: 0,
    fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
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
  navLinks: {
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
  authGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginLeft: '8px',
  },
  userInfo: {
    fontSize: '0.85rem',
    color: '#64748b',
  },
  roleTag: {
    fontWeight: '600',
    color: '#0f172a',
    textTransform: 'capitalize',
  },
  signInBtn: {
    backgroundColor: '#ea580c',
    color: '#ffffff',
    padding: '8px 16px',
    borderRadius: '6px',
    textDecoration: 'none',
    fontSize: '0.9rem',
    fontWeight: '600',
  },
  signOutBtn: {
    backgroundColor: 'transparent',
    border: '1px solid #cbd5e1',
    padding: '6px 12px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '0.85rem',
    color: '#475569',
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