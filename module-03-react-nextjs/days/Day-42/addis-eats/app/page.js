import Link from 'next/link';
import { getSession } from '@/lib/session';

export const metadata = {
  title: 'Addis Eats | Authentic Ethiopian Food Delivery',
  description: 'Order traditional Ethiopian dishes with real-time live order updates.',
};

export default async function HomePage() {
  const session = await getSession();

  const featuredDishes = [
    {
      id: 'doro-wat',
      name: 'Doro Wat',
      description: 'Slow-cooked spicy chicken stew simmered in rich berbere sauce, served with boiled eggs and fresh injera.',
      price: '420 ETB',
      tag: 'Customer Favorite',
    },
    {
      id: 'shekla-tibs',
      name: 'Shekla Tibs',
      description: 'Tender cubed beef sautéed with onions, rosemary, jalapeños, and awaze paste, served on a hot clay pot.',
      price: '380 ETB',
      tag: 'Chef Special',
    },
    {
      id: 'beyaynetu',
      name: 'Beyaynetu',
      description: 'A colorful plant-based feast of misir wat, gomen, kik alicha, and shiro served over soft sourdough injera.',
      price: '260 ETB',
      tag: 'Vegetarian',
    },
  ];

  return (
    <div style={styles.container}>
      <section style={styles.heroSection}>
        <div style={styles.badge}>Freshly prepared in Addis Ababa</div>
        <h1 style={styles.heroTitle}>Authentic Ethiopian Flavors, Delivered Fresh to Your Door.</h1>
        <p style={styles.heroSubtitle}>
          From sizzling hot tibs to savory berbere stews, explore handcrafted dishes with real-time order tracking.
        </p>

        <div style={styles.ctaGroup}>
          <Link href="/menu" style={styles.primaryBtn}>Explore Menu & Order</Link>
          {session ? (
            <Link href="/orders" style={styles.secondaryBtn}>View Active Orders</Link>
          ) : (
            <Link href="/signin" style={styles.secondaryBtn}>Sign In to Order</Link>
          )}
        </div>

        {session && (
          <div style={styles.sessionBanner}>
            <span>
              Signed in as <strong>{session.email}</strong>{' '}
              <span style={styles.roleTag}>({session.role})</span>
            </span>
            {session.role === 'staff' && (
              <Link href="/kitchen" style={styles.kitchenLink}>Go to Kitchen Prep Screen →</Link>
            )}
          </div>
        )}
      </section>

      <section style={styles.featuredSection}>
        <div style={styles.sectionHeader}>
          <h2 style={styles.sectionTitle}>Popular Dishes Today</h2>
          <Link href="/menu" style={styles.viewAllLink}>See Full Menu →</Link>
        </div>

        <div style={styles.grid}>
          {featuredDishes.map((dish) => (
            <div key={dish.id} style={styles.card}>
              <div style={styles.cardTag}>{dish.tag}</div>
              <h3 style={styles.cardTitle}>{dish.name}</h3>
              <p style={styles.cardDesc}>{dish.description}</p>
              <div style={styles.cardFooter}>
                <span style={styles.cardPrice}>{dish.price}</span>
                <Link href={`/menu?search=${encodeURIComponent(dish.name.split(' ')[0])}`} style={styles.orderLink}>Order Now</Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section style={styles.infoSection}>
        <h2 style={styles.sectionTitleCenter}>How Addis Eats Works</h2>
        <div style={styles.stepsGrid}>
          <div style={styles.stepBox}>
            <div style={styles.stepIcon}>🔍</div>
            <h3>1. Browse & Search</h3>
            <p>Use the live menu search to quickly find your favorite dishes, combos, and drinks in seconds.</p>
          </div>
          <div style={styles.stepBox}>
            <div style={styles.stepIcon}>🔒</div>
            <h3>2. Secure Checkout</h3>
            <p>Complete a protected checkout with delivery details and payment confirmation before your order is placed.</p>
          </div>
          <div style={styles.stepBox}>
            <div style={styles.stepIcon}>⏱️</div>
            <h3>3. Live Tracking</h3>
            <p>Track the status of your meal from preparation to pickup or doorstep delivery using live updates.</p>
          </div>
        </div>
      </section>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '48px',
    paddingBottom: '32px',
  },
  heroSection: {
    backgroundColor: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '12px',
    padding: '48px 32px',
    textAlign: 'center',
    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
  },
  badge: {
    display: 'inline-block',
    backgroundColor: '#fff7ed',
    color: '#c2410c',
    padding: '6px 14px',
    borderRadius: '20px',
    fontSize: '0.85rem',
    fontWeight: '600',
    marginBottom: '16px',
  },
  heroTitle: {
    fontSize: '2.4rem',
    fontWeight: '800',
    color: '#0f172a',
    margin: '0 0 16px 0',
    lineHeight: '1.2',
  },
  heroSubtitle: {
    fontSize: '1.1rem',
    color: '#475569',
    maxWidth: '640px',
    margin: '0 auto 28px auto',
    lineHeight: '1.6',
  },
  ctaGroup: {
    display: 'flex',
    justifyContent: 'center',
    gap: '14px',
    flexWrap: 'wrap',
  },
  primaryBtn: {
    backgroundColor: '#f97316',
    color: '#ffffff',
    padding: '12px 24px',
    borderRadius: '8px',
    textDecoration: 'none',
    fontWeight: '600',
    fontSize: '1rem',
  },
  secondaryBtn: {
    backgroundColor: '#f1f5f9',
    color: '#1e293b',
    border: '1px solid #cbd5e1',
    padding: '12px 24px',
    borderRadius: '8px',
    textDecoration: 'none',
    fontWeight: '600',
    fontSize: '1rem',
  },
  sessionBanner: {
    marginTop: '28px',
    padding: '12px 18px',
    backgroundColor: '#f8fafc',
    borderRadius: '8px',
    border: '1px solid #e2e8f0',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '16px',
    fontSize: '0.9rem',
    color: '#334155',
  },
  roleTag: {
    backgroundColor: '#e2e8f0',
    padding: '2px 8px',
    borderRadius: '4px',
    textTransform: 'capitalize',
    fontSize: '0.8rem',
  },
  kitchenLink: {
    color: '#ea580c',
    fontWeight: '600',
    textDecoration: 'none',
  },
  featuredSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  sectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: '1.6rem',
    fontWeight: '700',
    color: '#0f172a',
    margin: 0,
  },
  sectionTitleCenter: {
    fontSize: '1.6rem',
    fontWeight: '700',
    color: '#0f172a',
    textAlign: 'center',
    marginBottom: '28px',
  },
  viewAllLink: {
    color: '#ea580c',
    fontWeight: '600',
    textDecoration: 'none',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '20px',
  },
  card: {
    backgroundColor: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '10px',
    padding: '24px',
    display: 'flex',
    flexDirection: 'column',
    position: 'relative',
  },
  cardTag: {
    position: 'absolute',
    top: '16px',
    right: '16px',
    backgroundColor: '#fed7aa',
    color: '#9a3412',
    fontSize: '0.75rem',
    fontWeight: '700',
    padding: '4px 8px',
    borderRadius: '4px',
  },
  cardTitle: {
    fontSize: '1.2rem',
    fontWeight: '700',
    color: '#0f172a',
    margin: '8px 0 10px 0',
  },
  cardDesc: {
    fontSize: '0.9rem',
    color: '#64748b',
    lineHeight: '1.5',
    flex: '1',
    margin: '0 0 18px 0',
  },
  cardFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTop: '1px solid #f1f5f9',
    paddingTop: '14px',
  },
  cardPrice: {
    fontWeight: '700',
    fontSize: '1.1rem',
    color: '#ea580c',
  },
  orderLink: {
    color: '#ea580c',
    fontWeight: '600',
    fontSize: '0.9rem',
    textDecoration: 'none',
  },
  infoSection: {
    backgroundColor: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '12px',
    padding: '36px 24px',
  },
  stepsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
    gap: '24px',
    textAlign: 'center',
  },
  stepBox: {
    padding: '16px',
  },
  stepIcon: {
    fontSize: '2rem',
    marginBottom: '12px',
  },
};