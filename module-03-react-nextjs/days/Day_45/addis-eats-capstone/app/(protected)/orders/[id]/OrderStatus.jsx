'use client';

import { useState, useEffect, useRef } from 'react';
import { useToast } from '@/components/ToastProvider';

const STATUS_STEPS = ['PENDING', 'PREPARING', 'ON_THE_WAY', 'DELIVERED'];

export default function OrderStatus({ initialStatus, orderId }) {
  const [status, setStatus] = useState(initialStatus);
  const [pollError, setPollError] = useState(false);
  const lastNotifiedStatus = useRef(initialStatus);
  const notify = useToast();

  useEffect(() => {
    let active = true;
    const pollStatus = async () => {
      try {
        const res = await fetch(`/api/orders/${orderId}`, {
          cache: 'no-store',
        });
        if (!res.ok) {
          throw new Error(`Order status request failed (${res.status}).`);
        }
        const data = await res.json();
        if (active && data.status) {
          if (data.status !== lastNotifiedStatus.current) {
            lastNotifiedStatus.current = data.status;
            notify(
              `Order ${orderId} status updated to ${data.status.replaceAll('_', ' ').toLowerCase()}.`
            );
          }
          setStatus(data.status);
          setPollError(false);
        }
      } catch {
        if (active) setPollError(true);
      }
    };
    pollStatus();
    const interval = setInterval(pollStatus, 5000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [orderId, notify]);

  const currentStepIndex = STATUS_STEPS.indexOf(status);

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-base font-bold text-slate-900">Live Order Status</h3>
        <span
          aria-live="polite"
          className="animate-status-pulse bg-emerald-100 text-emerald-800 text-xs font-extrabold px-3 py-1 rounded-full border border-emerald-200"
        >
          ● {status}
        </span>
      </div>
      {pollError && (
        <p role="status" className="mb-4 text-xs font-medium text-amber-700">
          Live updates are temporarily unavailable. Retrying automatically.
        </p>
      )}

      <div className="grid grid-cols-4 gap-2 text-center relative">
        {STATUS_STEPS.map((step, idx) => {
          const isCompleted = idx <= currentStepIndex;
          return (
            <div key={step} className="flex flex-col items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs mb-2 transition-colors ${
                  isCompleted
                    ? 'bg-amber-500 text-white shadow-md'
                    : 'bg-slate-100 text-slate-400 border border-slate-200'
                }`}
              >
                {idx + 1}
              </div>
              <span className={`text-xs font-medium ${
                isCompleted ? 'text-slate-900 font-bold' : 'text-slate-400'
              }`}>
              {step.replaceAll('_', ' ')}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}