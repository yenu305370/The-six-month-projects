'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { cancelOrder } from '@/actions/orders';

export default function CancelOrderButton({ orderId }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState('');

  function handleCancel() {
    setError('');
    startTransition(async () => {
      try {
        const result = await cancelOrder(orderId);
        if (!result.success) {
          setError(result.error || 'This order could not be cancelled.');
          return;
        }
        router.refresh();
      } catch {
        setError('Could not cancel the order. Please try again.');
      }
    });
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <button
        type="button"
        onClick={handleCancel}
        disabled={isPending}
        className="rounded-xl border border-rose-200 px-4 py-2.5 text-sm font-bold text-rose-700 transition hover:bg-rose-50 disabled:cursor-wait disabled:opacity-60"
      >
        {isPending ? 'Cancelling…' : 'Cancel order'}
      </button>
      {error && <p role="alert" className="text-sm font-medium text-rose-700">{error}</p>}
    </div>
  );
}
