'use client';

import { useState, useEffect } from 'react';

const STATUS_STEPS = ['PENDING', 'PREPARING', 'ON_THE_WAY', 'DELIVERED'];

export default function OrderStatus({ initialStatus, orderId }) {
  const [status, setStatus] = useState(initialStatus);

  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/orders/${orderId}/status`);
        if (res.ok) {
          const data = await res.json();
          if (data.status) {
            setStatus(data.status);
          }
        }
      } catch (err) {
        console.error('Failed to poll order status:', err);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [orderId]);

  const currentStepIndex = STATUS_STEPS.indexOf(status);

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-6">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-base font-bold text-slate-900">Live Order Status</h3>
        <span className="animate-status-pulse bg-emerald-100 text-emerald-800 text-xs font-extrabold px-3 py-1 rounded-full border border-emerald-200">
          ● {status}
        </span>
      </div>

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
                {step.replace('_', ' ')}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}