'use client';

import { useEffect, useMemo, useState } from 'react';

const defaultOrderItems = [
  { name: 'Doro Wat', quantity: 1, price: 420 },
  { name: 'Fresh Salad', quantity: 2, price: 120 },
  { name: 'Mango Juice', quantity: 1, price: 110 },
];

export default function CheckoutPage() {
  const [cartItems, setCartItems] = useState(defaultOrderItems);
  const [form, setForm] = useState({
    fullName: 'Amanuel Bekele',
    phone: '+251 911 234 567',
    address: 'Bole Medhanialem, Addis Ababa',
    paymentMethod: 'card',
    note: '',
  });
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const savedCart = JSON.parse(localStorage.getItem('addis_cart') || '[]');
    if (savedCart.length > 0) {
      setCartItems(savedCart);
    }
  }, []);

  const subtotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity * item.price, 0),
    [cartItems]
  );
  const deliveryFee = 80;
  const total = subtotal + deliveryFee;

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setSubmitted(true);
  };

  return (
    <main style={{ maxWidth: 980, margin: '40px auto', padding: '0 20px 48px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <p style={{ margin: 0, color: '#f97316', fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', fontSize: 12 }}>
            Secure Checkout
          </p>
          <h1 style={{ margin: '8px 0 0', fontSize: '2.2rem', color: '#111827' }}>Complete your order</h1>
        </div>
        <div style={{ background: '#ecfdf5', color: '#065f46', borderRadius: 999, padding: '8px 12px', fontWeight: 700 }}>
          🔒 Protected payment
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 0.9fr', gap: 24 }}>
        <form onSubmit={handleSubmit} style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 18, padding: 24 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <label style={styles.label}>
              <span>Full name</span>{' '}
              <input name="fullName" value={form.fullName} onChange={handleChange} style={styles.input} />
            </label>
            <label style={styles.label}>
              <span>Phone number</span>{' '}
              <input name="phone" value={form.phone} onChange={handleChange} style={styles.input} />
            </label>
          </div>

          <label style={{ ...styles.label, marginTop: 16 }}>
            <span>Delivery address</span>{' '}
            <input name="address" value={form.address} onChange={handleChange} style={styles.input} />
          </label>

          <div style={{ marginTop: 20 }}>
            <div style={{ fontWeight: 700, marginBottom: 12 }}>Payment method</div>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              {['card', 'cash', 'telebirr'].map((method) => (
                <label key={method} style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '10px 12px',
                  border: form.paymentMethod === method ? '1px solid #f97316' : '1px solid #d1d5db',
                  borderRadius: 12,
                  background: form.paymentMethod === method ? '#fff7ed' : '#fff',
                  fontWeight: 600,
                  textTransform: 'capitalize',
                  cursor: 'pointer',
                }}>
                  <input type="radio" name="paymentMethod" value={method} checked={form.paymentMethod === method} onChange={handleChange} />
                  {method}
                </label>
              ))}
            </div>
          </div>

          <label style={{ ...styles.label, marginTop: 20 }}>
            <span>Delivery notes</span>{' '}
            <textarea name="note" value={form.note} onChange={handleChange} rows={4} style={{ ...styles.input, resize: 'vertical', minHeight: 100 }} placeholder="Optional: door code, landmark, or delivery instructions" />
          </label>

          <button type="submit" style={{ marginTop: 24, width: '100%', border: 'none', background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)', color: '#fff', padding: '14px 18px', borderRadius: 12, fontWeight: 800, fontSize: '1rem', cursor: 'pointer' }}>
            Place secure order
          </button>

          {submitted && (
            <div style={{ marginTop: 18, background: '#ecfdf5', color: '#065f46', borderRadius: 12, padding: '12px 14px', fontWeight: 600 }}>
              Order placed successfully. Your live tracking number is <strong>#ADD-2048</strong>.
            </div>
          )}
        </form>

        <aside style={{ background: '#fff7ed', border: '1px solid #fed7aa', borderRadius: 18, padding: 24, height: 'fit-content' }}>
          <div style={{ fontWeight: 800, fontSize: '1.1rem', color: '#7c2d12', marginBottom: 16 }}>Order summary</div>

          {cartItems.length === 0 ? (
            <div style={{ color: '#7c2d12', fontWeight: 700 }}>Your cart is empty. Add dishes from the menu to continue.</div>
          ) : (
            cartItems.map((item) => (
              <div key={item.name} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, color: '#374151' }}>
                <span>{item.name} × {item.quantity}</span>
                <span>{item.quantity * item.price} ETB</span>
              </div>
            ))
          )}

          <div style={{ borderTop: '1px solid #fdba74', margin: '16px 0', paddingTop: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}><span>Subtotal</span><strong>{subtotal} ETB</strong></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}><span>Delivery</span><strong>{deliveryFee} ETB</strong></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}><span>Tax</span><strong>0 ETB</strong></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.2rem', fontWeight: 800, color: '#7c2d12' }}><span>Total</span><span>{total} ETB</span></div>
          </div>

          <div style={{ marginTop: 20, background: '#fff', borderRadius: 12, padding: 12, border: '1px solid #fed7aa' }}>
            <div style={{ fontWeight: 700, color: '#7c2d12' }}>Tracking status</div>
            <div style={{ marginTop: 8, color: '#475569' }}>Order is queued and will update live after confirmation.</div>
          </div>
        </aside>
      </div>
    </main>
  );
}

const styles = {
  label: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
    fontWeight: 700,
    color: '#374151',
  },
  input: {
    width: '100%',
    boxSizing: 'border-box',
    padding: '12px 14px',
    borderRadius: 12,
    border: '1px solid #d1d5db',
    fontSize: '1rem',
    background: '#fff',
  },
};
