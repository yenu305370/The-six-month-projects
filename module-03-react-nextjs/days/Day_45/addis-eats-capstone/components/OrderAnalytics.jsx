'use client';

import { formatETB } from '@/lib/formatters';

export default function OrderAnalytics({ data = [] }) {
  const maxAmount = Math.max(...data.map((d) => d.total), 1);

  return (
    <div className="p-6 bg-white border border-slate-200/80 rounded-2xl shadow-sm">
      <h2 className="text-lg font-bold mb-4 text-slate-900">Weekly Gross Revenue</h2>
      <div className="flex items-end gap-3 h-48 pt-6">
        {data.map((day) => {
          const heightPercent = (day.total / maxAmount) * 100;
          return (
            <div key={day.day} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
              <span className="text-[10px] font-bold text-slate-600">{formatETB(day.total)}</span>
              <div
                style={{ height: `${heightPercent}%` }}
                className="w-full bg-amber-500 rounded-t-lg transition-all duration-500 hover:bg-amber-600 shadow-sm"
              />
              <span className="text-xs text-slate-400 font-medium">{day.day}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}