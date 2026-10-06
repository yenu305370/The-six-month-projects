'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useCart } from '@/lib/useCart';

const money = (n) => `${n.toLocaleString('en-US')} ETB`;

export default function CheckoutPage() {
  const { items, total, clear } = useCart();

  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (submitting || items.length === 0) return;

    setSubmitting(true);

    // Snapshot details before clearing cart state
    const orderDetails = {
      orderId: `AE-${Date.now().toString().slice(-6)}`,
      items: [...items],
      total,
      address,
      phone,
      notes,
    };

    // Simulate order placement delay
    setTimeout(() => {
      clear();
      setConfirmedOrder(orderDetails);
      setSubmitting(false);
    }, 700);
  };

  // 1. Post-order confirmation view
  if (confirmedOrder) {
    return (
      <main style={{ padding: '48px 20px', maxWidth: '580px', margin: '0 auto', textAlign: 'center' }}>
        <div style={{ fontSize: '3rem', marginBottom: '12px' }}>✅</div>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#0f172a', marginBottom: '8px' }}>
          Order Confirmed!
        </h1>
        <p style={{ color: '#64748b', fontSize: '0.95rem', marginBottom: '24px' }}>
          Order <strong>#{confirmedOrder.orderId}</strong> has been received and is being prepared.
        </p>

        <div
          style={{
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '12px',
            padding: '20px',
            textAlign: 'left',
            marginBottom: '28px',
          }}
        >
          <div style={{ fontSize: '0.9rem', color: '#475569', marginBottom: '6px' }}>
            <strong>Delivery Address:</strong> {confirmedOrder.address}
          </div>
          <div style={{ fontSize: '0.9rem', color: '#475569', marginBottom: confirmedOrder.notes ? '6px' : '16px' }}>
            <strong>Phone:</strong> {confirmedOrder.phone}
          </div>
          {confirmedOrder.notes && (
            <div style={{ fontSize: '0.9rem', color: '#475569', marginBottom: '16px' }}>
              <strong>Instructions:</strong> {confirmedOrder.notes}
            </div>
          )}

          <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '12px' }}>
            {confirmedOrder.items.map((item, index) => (
              <div
                key={`${item.id ?? 'receipt'}-${index}`}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '0.875rem',
                  marginBottom: '6px',
                  color: '#334155',
                }}
              >
                <span>{item.qty}× {item.name}</span>
                <span>{money(item.price * item.qty)}</span>
              </div>
            ))}

            <div
              style={{
                borderTop: '1px dashed #cbd5e1',
                marginTop: '12px',
                paddingTop: '10px',
                display: 'flex',
                justifyContent: 'space-between',
                fontWeight: 700,
                color: '#0f172a',
              }}
            >
              <span>Total Paid</span>
              <span style={{ color: '#ea580c' }}>{money(confirmedOrder.total)}</span>
            </div>
          </div>
        </div>

        <Link
          href="/"
          style={{
            display: 'inline-block',
            backgroundColor: '#ea580c',
            color: '#fff',
            padding: '12px 28px',
            borderRadius: '8px',
            textDecoration: 'none',
            fontWeight: 600,
            fontSize: '0.95rem',
          }}
        >
          Return to Menu
        </Link>
      </main>
    );
  }

  // 2. Standard checkout form view
  return (
    <main style={{ padding: '40px 20px', maxWidth: '600px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '1.8rem', fontWeight: 700, marginBottom: '20px', color: '#0f172a' }}>
        Checkout
      </h1>

      {items.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px 0' }}>
          <p style={{ color: '#64748b', marginBottom: '16px' }}>Your cart is empty.</p>
          <Link
            href="/"
            style={{
              display: 'inline-block',
              color: '#ea580c',
              fontWeight: 600,
              textDecoration: 'none',
            }}
          >
            ← Return to menu
          </Link>
        </div>
      ) : (
        <div>
          {/* Order Summary */}
          <div
            style={{
              background: '#f8fafc',
              padding: '16px',
              borderRadius: '8px',
              border: '1px solid #e2e8f0',
              marginBottom: '24px',
            }}
          >
            <h2 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '12px', color: '#1e293b' }}>
              Order Summary
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {items.map((item, index) => (
                <div
                  key={`${item.id ?? 'item'}-${index}`}
                  style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: '#334155' }}
                >
                  <span>{item.qty}× {item.name}</span>
                  <span>{money(item.price * item.qty)}</span>
                </div>
              ))}
            </div>

            <div
              style={{
                borderTop: '1px solid #e2e8f0',
                marginTop: '12px',
                paddingTop: '12px',
                display: 'flex',
                justifyContent: 'space-between',
                fontWeight: 700,
                color: '#0f172a',
              }}
            >
              <span>Total</span>
              <span style={{ color: '#ea580c' }}>{money(total)}</span>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '16px' }}>
              <label
                htmlFor="delivery-address"
                style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, marginBottom: '6px', color: '#1e293b' }}
              >
                Delivery Address <span style={{ color: '#ef4444' }}>*</span>
              </label>
              <input
                id="delivery-address"
                required
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. Bole Medhanialem, Addis Ababa"
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  border: '1px solid #cbd5e1',
                  borderRadius: '8px',
                  boxSizing: 'border-box',
                  fontSize: '0.95rem',
                  outline: 'none',
                }}
              />
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label
                htmlFor="customer-phone"
                style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, marginBottom: '6px', color: '#1e293b' }}
              >
                Phone Number <span style={{ color: '#ef4444' }}>*</span>
              </label>
              <input
                id="customer-phone"
                required
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+251 9..."
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  border: '1px solid #cbd5e1',
                  borderRadius: '8px',
                  boxSizing: 'border-box',
                  fontSize: '0.95rem',
                  outline: 'none',
                }}
              />
            </div>

            <div style={{ marginBottom: '24px' }}>
              <label
                htmlFor="delivery-notes"
                style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, marginBottom: '6px', color: '#1e293b' }}
              >
                Delivery Instructions (Optional)
              </label>
              <input
                id="delivery-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Landmark, building floor, gate instructions"
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  border: '1px solid #cbd5e1',
                  borderRadius: '8px',
                  boxSizing: 'border-box',
                  fontSize: '0.95rem',
                  outline: 'none',
                }}
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              style={{
                width: '100%',
                backgroundColor: submitting ? '#9a3412' : '#ea580c',
                color: '#fff',
                padding: '14px',
                borderRadius: '8px',
                border: 'none',
                fontWeight: 600,
                fontSize: '1rem',
                cursor: submitting ? 'not-allowed' : 'pointer',
                transition: 'background-color 0.15s ease',
              }}
            >
              {submitting ? 'Placing Order...' : `Place Order (${money(total)})`}
            </button>
          </form>
        </div>
      )}
    </main>
  );
}