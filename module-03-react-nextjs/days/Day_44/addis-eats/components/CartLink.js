'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useCart } from '@/lib/useCart';

const money = (n) => `${n.toLocaleString('en-US')} ETB`;

export default function CartLink() {
  const { items, count, total, addItem, setQty, removeItem } = useCart();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;

    function onMouseDown(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    function onKeyDown(e) {
      if (e.key === 'Escape') setOpen(false);
    }

    document.addEventListener('mousedown', onMouseDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button 
        type="button" 
        onClick={() => setOpen((o) => !o)} 
        style={trigger} 
        aria-expanded={open}
      >
        <span>🛒 Cart</span>
        {count > 0 && (
          <span style={badge}>
            {count}
          </span>
        )}
      </button>

      {open && (
        <div style={panel}>
          {items.length === 0 ? (
            <p style={{ margin: 0, color: '#64748b', textAlign: 'center' }}>Your cart is empty</p>
          ) : (
            <>
              <div style={{ display: 'grid', gap: 10, maxHeight: 280, overflowY: 'auto' }}>
                {items.map((item, index) => (
                  <div key={item.id ?? `cart-item-${index}`} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{item.name}</div>
                      <div style={{ color: '#64748b', fontSize: '0.8rem' }}>
                        {money(item.price * item.qty)}
                      </div>
                    </div>
                    <button type="button" onClick={() => setQty(item.id, item.qty - 1)} style={miniBtn} aria-label="Decrease">
                      −
                    </button>
                    <span style={{ minWidth: 18, textAlign: 'center' }}>{item.qty}</span>
                    <button type="button" onClick={() => addItem(item)} style={miniBtn} aria-label="Increase">
                      +
                    </button>
                    <button type="button" onClick={() => removeItem(item.id)} style={xBtn} aria-label="Remove">
                      ✕
                    </button>
                  </div>
                ))}
              </div>

              <div style={{ borderTop: '1px solid #e2e8f0', marginTop: 12, paddingTop: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, marginBottom: 10 }}>
                  <span>Total</span>
                  <span>{money(total)}</span>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <Link href="/cart" onClick={() => setOpen(false)} style={secondaryLink}>
                    View Cart
                  </Link>
                  <Link href="/checkout" onClick={() => setOpen(false)} style={primaryLink}>
                    Checkout
                  </Link>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

const trigger = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  background: 'transparent',
  border: 'none',
  padding: 0,
  color: '#334155',
  fontSize: '0.95rem',
  fontWeight: 500,
  cursor: 'pointer',
  fontFamily: 'inherit',
};

const badge = {
  display: 'inline-block',
  minWidth: 20,
  height: 20,
  lineHeight: '20px',
  padding: '0 6px',
  borderRadius: 10,
  background: '#ea580c',
  color: '#fff',
  fontSize: '0.75rem',
  fontWeight: 700,
  textAlign: 'center',
};

const panel = {
  position: 'absolute',
  right: 0,
  top: 'calc(100% + 12px)',
  width: 320,
  background: '#fff',
  border: '1px solid #e2e8f0',
  borderRadius: 12,
  boxShadow: '0 10px 30px rgba(15, 23, 42, 0.15)',
  padding: 16,
  zIndex: 60,
};

const miniBtn = {
  width: 26,
  height: 26,
  borderRadius: 6,
  border: '1px solid #cbd5e1',
  background: '#fff',
  cursor: 'pointer',
};

const xBtn = {
  border: 'none',
  background: 'transparent',
  color: '#94a3b8',
  cursor: 'pointer',
};

const primaryLink = {
  flex: 1,
  textAlign: 'center',
  background: '#ea580c',
  color: '#fff',
  padding: '8px 12px',
  borderRadius: 8,
  textDecoration: 'none',
  fontWeight: 600,
  fontSize: '0.9rem',
};

const secondaryLink = {
  flex: 1,
  textAlign: 'center',
  border: '1px solid #cbd5e1',
  color: '#334155',
  padding: '8px 12px',
  borderRadius: 8,
  textDecoration: 'none',
  fontWeight: 600,
  fontSize: '0.9rem',
};