'use client';
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { monthLabel } from '@/lib/format';

export function MonthlyChart({ data, kind = 'bar', unit = '', label }) {
  const rows = data.map((d) => ({ name: monthLabel(d.month), value: d.value }));
  const common = { data: rows, margin: { top: 8, right: 8, left: 0, bottom: 0 } };
  const axes = [<CartesianGrid key="g" strokeDasharray="3 3" stroke="#D9DFD8" />, <XAxis key="x" dataKey="name" tick={{ fontSize: 12 }} />, <YAxis key="y" tick={{ fontSize: 12 }} width={56} />, <Tooltip key="t" formatter={(v) => [`${unit}${Number(v).toLocaleString()}`, label]} />];
  return (
    <div className="chart-box" role="img" aria-label={`${label} by month chart. A data table follows.`}>
      <ResponsiveContainer width="100%" height="100%">
        {kind === 'line' ? <LineChart {...common}>{axes}<Line type="monotone" dataKey="value" stroke="#1B7A5C" strokeWidth={3} dot={{ r: 4 }} /></LineChart>
          : <BarChart {...common}>{axes}<Bar dataKey="value" fill="#1B7A5C" radius={[6, 6, 0, 0]} /></BarChart>}
      </ResponsiveContainer>
    </div>
  );
}
export function CategoryChart({ data, label }) {
  return (
    <div className="chart-box" role="img" aria-label={`${label} chart. A data table follows.`}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#D9DFD8" /><XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} /><YAxis allowDecimals={false} width={32} tick={{ fontSize: 12 }} /><Tooltip />
          <Bar dataKey="value" fill="#F2B52B" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
