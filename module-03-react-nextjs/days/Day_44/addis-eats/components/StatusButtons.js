'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { STATUSES, STATUS_LABEL } from '@/lib/orderStatus';

export default function StatusButtons({ id, status }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function change(next) {
    if (next === status || busy) return;
    setBusy(true);
    try {
      await fetch(`/api/orders/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: next }),
      });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      {STATUSES.map((s) => {
        const active = s === status;
        return (
          <button
            key={s}
            type="button"
            disabled={active || busy}
            onClick={() => change(s)}
            style={{
              padding: '6px 12px',
              borderRadius: 6,
              border: active ? '1px solid #ea580c' : '1px solid #cbd5e1',
              background: active ? '#ea580c' : '#fff',
              color: active ? '#fff' : '#334155',
              fontSize: '0.85rem',
              fontWeight: 600,
              cursor: active || busy ? 'default' : 'pointer',
            }}
          >
            {STATUS_LABEL[s]}
          </button>
        );
      })}
    </div>
  );
}