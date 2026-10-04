'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

export default function SignInPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawNext = searchParams.get('next');

const safeNext =
    rawNext?.startsWith('/') && !rawNext.startsWith('//')
      ? rawNext
      : '/';

  const [email, setEmail] = useState('');
  const [role, setRole] = useState('customer'); // toggle to test customer vs staff
  const [error, setError] = useState('');

  const handleSignIn = async (e) => {
    e.preventDefault();
    setError('');

    const res = await fetch('/api/auth/signin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, role }),
    });

    if (res.ok) {
      router.push(safeNext);
      router.refresh();
    } else {
      setError('Failed to sign in. Please try again.');
    }
  };

  return (
    <div style={{ maxWidth: 400, margin: '36px auto', padding: 28, background: 'linear-gradient(180deg, #fff7ed 0%, #ffffff 100%)', border: '1px solid #fed7aa', borderRadius: 12, boxShadow: '0 12px 32px rgba(124,45,18,0.08)' }}>
      <h2 style={{ margin: '0 0 20px', color: '#c2410c' }}>Sign In to Addis Eats</h2>
      {error && <p role="alert" style={{ color: '#b91c1c' }}>{error}</p>}

      <form onSubmit={handleSignIn}>
        <div style={{ marginBottom: 14 }}>
          <label htmlFor="email">Email Address</label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{ width: '100%', boxSizing: 'border-box', padding: 10, marginTop: 6, display: 'block', border: '1px solid #fdba74', borderRadius: 6 }}
          />
        </div>

        <div style={{ marginBottom: 18 }}>
          <label htmlFor="role">User Role</label>
          <select
            id="role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            style={{ width: '100%', boxSizing: 'border-box', padding: 10, marginTop: 6, display: 'block', border: '1px solid #fdba74', borderRadius: 6, background: '#fff' }}
          >
            <option value="customer">Customer</option>
            <option value="staff">Kitchen Staff</option>
          </select>
        </div>

        <button
          type="submit"
          style={{
            width: '100%',
            padding: 10,
            background: '#f97316',
            color: '#fff',
            border: 'none',
            borderRadius: 6,
            cursor: 'pointer',
          }}
        >
          Sign In
        </button>
      </form>
    </div>
  );
}