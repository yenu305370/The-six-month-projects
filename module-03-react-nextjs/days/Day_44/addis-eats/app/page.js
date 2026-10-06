import Link from 'next/link';

export default function HomePage() {
  return (
    <section style={{ textAlign: 'center', padding: '48px 0' }}>
      <h1
        style={{
          fontSize: '2.25rem',
          fontWeight: 700,
          color: '#c2410c',
          margin: 0,
        }}
      >
        Welcome to Addis Eats 🍲
      </h1>

      <p
        style={{
          color: '#475569',
          maxWidth: 520,
          margin: '16px auto 24px',
          lineHeight: 1.6,
        }}
      >
        Authentic Ethiopian dishes, delivered fast, with live order tracking.
      </p>

      <Link
        href="/menu"
        style={{
          display: 'inline-block',
          backgroundColor: '#ea580c',
          color: '#ffffff',
          padding: '12px 24px',
          borderRadius: 8,
          textDecoration: 'none',
          fontWeight: 600,
        }}
      >
        Browse the Menu
      </Link>
    </section>
  );
}