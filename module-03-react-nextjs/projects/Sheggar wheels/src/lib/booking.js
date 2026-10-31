import { parseISODate, toISODate, isISODate, todayISO } from './format';

export const FEE_RATE = 0.1;
export const MAX_DAYS = 30;
export const ACTIVE = ['confirmed', 'in_progress'];

// Finite state machine: from -> to -> roles allowed to perform the move.
export const TRANSITIONS = {
  requested: { confirmed: ['owner'], declined: ['owner'], cancelled: ['renter'] },
  confirmed: { in_progress: ['owner', 'renter'], cancelled: ['renter', 'owner'] },
  in_progress: { completed: ['owner'], disputed: ['owner', 'renter'] },
  completed: { reviewed: ['renter'] },
  disputed: { resolved: ['admin'] },
  reviewed: {}, declined: {}, cancelled: {}, resolved: {},
};
export const TERMINAL = ['reviewed', 'declined', 'cancelled', 'resolved'];
export const GENERIC_TARGETS = ['confirmed', 'declined', 'cancelled', 'in_progress', 'completed'];
export const ACTION_LABEL = { 
  confirmed: 'Approve request', 
  declined: 'Decline request', 
  cancelled: 'Cancel booking', 
  in_progress: 'Start rental', 
  completed: 'Mark returned' 
};

export function enumerateDates(start, end) {
  const out = []; 
  let d = parseISODate(start); 
  const last = parseISODate(end);
  while (d <= last && out.length < 400) { 
    out.push(toISODate(d)); 
    d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1); 
  }
  return out;
}

export const rangesOverlap = (aS, aE, bS, bE) => aS <= bE && bS <= aE;

/** Inclusive day count; the agreed price is snapshotted onto the booking. */
export function computeQuote(pricePerDay, start, end) {
  const days = enumerateDates(start, end).length;
  const subtotal = days * pricePerDay;
  const fee = Math.round(subtotal * FEE_RATE);
  return { days, subtotal, fee, total: subtotal + fee };
}

export function validateRange(start, end, today = todayISO()) {
  if (!start || !end) return 'Choose a pick-up and return date.';
  if (!isISODate(start) || !isISODate(end)) return 'Dates must be valid.';
  if (start < today) return 'Pick-up date cannot be in the past.';
  if (end < start) return 'Return date must be on or after the pick-up date.';
  if (enumerateDates(start, end).length > MAX_DAYS) return `Rentals are limited to ${MAX_DAYS} days.`;
  return null;
}

export function rangeAvailable(car, bookings, start, end, ignoreBookingId) {
  if (car.unavailableDates?.some((d) => d >= start && d <= end)) return false;
  return !bookings.some((b) => 
    b.carId === car.id && 
    b.id !== ignoreBookingId && 
    ACTIVE.includes(b.status) && 
    rangesOverlap(start, end, b.startDate, b.endDate)
  );
}

export function rolesOnBooking(b, user) {
  if (!b || !user) return [];
  const r = [];

  if (user.role === 'admin' || user.isAdmin) {
    r.push('admin');
  }
  if (user.id && (user.id === b.renterId || user.id === b.userId)) {
    r.push('renter');
  }
  if (user.id && (user.id === b.ownerId || user.id === b.carOwnerId)) {
    r.push('owner');
  }

  return r;
}

/** Generic transition buttons the user may use right now (UI hint only; actions re-check). */
export function availableTransitions(b, user, today = todayISO()) {
  const roles = rolesOnBooking(b, user);
  return Object.entries(TRANSITIONS[b.status] || {})
    .filter(([to, who]) => GENERIC_TARGETS.includes(to) && who.some((r) => roles.includes(r)))
    .filter(([to]) => !(to === 'cancelled' && b.status === 'confirmed' && b.startDate <= today))
    .map(([to]) => to);
}

export const LIFECYCLE = ['requested', 'confirmed', 'in_progress', 'completed', 'reviewed'];
export { addDays } from './format';