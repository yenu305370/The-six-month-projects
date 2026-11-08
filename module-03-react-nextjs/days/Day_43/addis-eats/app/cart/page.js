'use client';

import Link from 'next/link';
import { useCart } from '@/lib/useCart';

const money = (n) => `${n.toLocaleString('en-US')} ETB`;

export default function CartPage() {
  const { items, count, total, addItem, setQty, removeItem, clear } = useCart();

  if (items.length === 0) {
    return (
      <main style={{ padding: '40px 20px', maxWidth: '640px', margin: '0 auto', textAlign: 'center' }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 700, marginBottom: '16px' }}>Your Cart</h1>
        <p style={{ color: '#64748b', marginBottom: '24px' }}>Your cart is currently empty.</p>
        <Link
          href="/"
          style={{
            display: 'inline-block',
            backgroundColor: '#ea580c',
            color: '#fff',
            padding: '10px 20px',
            borderRadius: '8px',
            textDecoration: 'none',
            fontWeight: 600,
          }}
        >
          Browse Menu
        </Link>
      </main>
    );
  }

  return (
    <main style={{ padding: '40px 20px', maxWidth: '640px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 700, margin: 0 }}>Your Cart ({count})</h1>
        <button
          type="button"
          onClick={clear}
          style={{
            background: 'none',
            border: 'none',
            color: '#ef4444',
            cursor: 'pointer',
            fontSize: '0.9rem',
            fontWeight: 500,
          }}
        >
          Clear all
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px' }}>
        {items.map((item, index) => (
          <div
            key={`${item.id ?? 'item'}-${index}`}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 16px',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              background: '#fff',
            }}
          >
            <div>
              <div style={{ fontWeight: 600 }}>{item.name}</div>
              <div style={{ color: '#64748b', fontSize: '0.85rem' }}>{money(item.price)} each</div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setQty(item.id, item.qty - 1)}
                style={{ width: '28px', height: '28px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer' }}
              >
                −
              </button>
              <span style={{ minWidth: '20px', textAlign: 'center', fontWeight: 600 }}>{item.qty}</span>
              <button
                type="button"
                onClick={() => addItem(item)}
                style={{ width: '28px', height: '28px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer' }}
              >
                +
              </button>
              <span style={{ fontWeight: 600, minWidth: '80px', textAlign: 'right' }}>
                {money(item.price * item.qty)}
              </span>
              <button
                type="button"
                onClick={() => removeItem(item.id)}
                style={{ border: 'none', background: 'transparent', color: '#94a3b8', cursor: 'pointer', padding: '4px' }}
                aria-label="Remove"
              >
                ✕
              </button>
            </div>
          </div>
        ))}
      </div>

      <div style={{ borderTop: '2px solid #e2e8f0', paddingTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <span style={{ fontSize: '1.2rem', fontWeight: 700 }}>Total</span>
        <span style={{ fontSize: '1.3rem', fontWeight: 700, color: '#ea580c' }}>{money(total)}</span>
      </div>

      <div style={{ display: 'flex', gap: '12px' }}>
        <Link
          href="/"
          style={{
            flex: 1,
            textAlign: 'center',
            border: '1px solid #cbd5e1',
            color: '#334155',
            padding: '12px',
            borderRadius: '8px',
            textDecoration: 'none',
            fontWeight: 600,
          }}
        >
          Continue Shopping
        </Link>
        <Link
          href="/checkout"
          style={{
            flex: 1,
            textAlign: 'center',
            backgroundColor: '#ea580c',
            color: '#fff',
            padding: '12px',
            borderRadius: '8px',
            textDecoration: 'none',
            fontWeight: 600,
          }}
        >
          Proceed to Checkout
        </Link>
      </div>
    </main>
  );
}