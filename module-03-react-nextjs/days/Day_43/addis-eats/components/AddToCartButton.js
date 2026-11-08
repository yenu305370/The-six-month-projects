'use client';

import { useCart } from '@/lib/useCart';

export default function AddToCartButton({ item }) {
  const { items, addItem, setQty } = useCart();
  const qty = items.find((i) => i.id === item.id)?.qty ?? 0;

  if (qty === 0) {
    return (
      <button type="button" onClick={() => addItem(item)} style={addBtn}>
        Add to Cart
      </button>
    );
  }

  return (
    <div style={stepper}>
      <button
        type="button"
        onClick={() => setQty(item.id, qty - 1)}
        style={stepBtn}
        aria-label={`Remove one ${item.name}`}
      >
        −
      </button>
      <span style={{ minWidth: 24, textAlign: 'center', fontWeight: 700 }}>{qty}</span>
      <button
        type="button"
        onClick={() => addItem(item)}
        style={stepBtn}
        aria-label={`Add one more ${item.name}`}
      >
        +
      </button>
    </div>
  );
}

const addBtn = {
  backgroundColor: '#ea580c',
  color: '#fff',
  border: 'none',
  padding: '8px 14px',
  borderRadius: 6,
  fontWeight: 600,
  cursor: 'pointer',
};

const stepper = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 8,
  border: '1px solid #ea580c',
  borderRadius: 6,
  padding: 2,
};

const stepBtn = {
  width: 30,
  height: 30,
  border: 'none',
  borderRadius: 4,
  background: '#ea580c',
  color: '#fff',
  fontSize: '1.1rem',
  fontWeight: 700,
  cursor: 'pointer',
};