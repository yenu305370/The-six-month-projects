'use client';

import { useEffect, useState } from 'react';
import { formatOrderStatus } from '@/lib/format';

export default function TrackStatus({ orderId, initialStatus }) {
  const [status, setStatus] = useState(initialStatus);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    if (initialStatus === 'DELIVERED' || initialStatus === 'CANCELLED') return;

    let active = true;
    let fallbackInterval;
    const source = new EventSource(`/api/orders/${encodeURIComponent(orderId)}/stream`);
    const refreshStatus = async () => {
      try {
        const response = await fetch('/api/track', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orderId }),
          cache: 'no-store',
        });
        if (!response.ok) throw new Error('Status unavailable');
        const result = await response.json();
        if (active && result.status) {
          setStatus(result.status);
          setUnavailable(false);
        }
      } catch {
        if (active) setUnavailable(true);
      }
    };

    source.onmessage = (event) => {
      try {
        const result = JSON.parse(event.data);
        if (active && result.status) {
          setStatus(result.status);
          setUnavailable(false);
          if (['DELIVERED', 'CANCELLED'].includes(result.status)) source.close();
        }
      } catch {
        setUnavailable(true);
      }
    };
    source.onerror = () => {
      if (!active) return;
      setUnavailable(true);
      source.close();
      void refreshStatus();
      fallbackInterval = setInterval(() => void refreshStatus(), 10000);
    };
    return () => {
      active = false;
      source.close();
      clearInterval(fallbackInterval);
    };
  }, [orderId, initialStatus]);

  return (
    <section aria-live="polite" className="rounded-3xl border border-orange-200 bg-orange-50 p-6">
      <p className="text-xs font-black uppercase tracking-[0.15em] text-orange-800">Order {orderId}</p>
      <h2 className="mt-2 text-2xl font-extrabold text-slate-900">{formatOrderStatus(status)}</h2>
      <p className="mt-2 text-sm text-slate-600">Order status refreshes automatically.</p>
      {unavailable && <p className="mt-2 text-sm text-orange-800">Live updates are temporarily unavailable. Retrying automatically.</p>}
    </section>
  );
}
