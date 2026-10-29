import { enumerateDates } from './booking';
import { addDays, monthKey, todayISO } from './format';

export const COMPLETED_RENTAL_STATUSES = ['completed', 'reviewed', 'resolved'];
export const COUNTS_AS_BOOKED = ['confirmed', 'in_progress', 'completed', 'reviewed', 'resolved', 'disputed'];

export function monthlySeries(bookings, valueFn, filter = () => true, months = 6) {
  const now = new Date(); const keys = [];
  for (let i = months - 1; i >= 0; i--) { const d = new Date(now.getFullYear(), now.getMonth() - i, 1); keys.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`); }
  const map = Object.fromEntries(keys.map((k) => [k, 0]));
  bookings.filter(filter).forEach((b) => { const k = monthKey(b.startDate); if (k in map) map[k] += valueFn(b); });
  return keys.map((month) => ({ month, value: map[month] }));
}
export function utilization(carId, bookings, windowDays = 30) {
  const t = todayISO(); const from = addDays(t, -(windowDays - 1)); const booked = new Set();
  bookings.filter((b) => b.carId === carId && COUNTS_AS_BOOKED.includes(b.status)).forEach((b) => enumerateDates(b.startDate, b.endDate).forEach((d) => { if (d >= from && d <= t) booked.add(d); }));
  return Math.round((booked.size / windowDays) * 100);
}
export const countBy = (list, key) => Object.fromEntries(
  list.reduce((counts, item) => {
    const value = String(item[key]);
    counts.set(value, (counts.get(value) || 0) + 1);
    return counts;
  }, new Map()),
);
