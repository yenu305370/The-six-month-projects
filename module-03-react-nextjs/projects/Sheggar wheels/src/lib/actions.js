// Domain actions. Every write re-checks: session, role, record ownership and current state.
import { KEYS, readSession, removeSession } from './storage';
import { getCar, getBooking, getBookings, getUsers, getUser, getReviews, getDisputes, getDispute, saveCar, saveBooking, saveReview, saveDispute, saveAnnouncement, saveUser, getCars, getAnnouncements } from './db';
import { getCurrentUser, hasRole, requireRole } from './auth';
import { TRANSITIONS, GENERIC_TARGETS, computeQuote, validateRange, rangeAvailable, rolesOnBooking, ACTIVE, rangesOverlap } from './booking';
import { INTERIOR_PHOTOS, NEIGHBOURHOODS, PHOTO_CHOICES } from './seed';
import { uid } from './ids';
import { nowISO, todayISO, isISODate } from './format';

const fail = (error, extra = {}) => ({ ok: false, error, ...extra });
const done = (data) => ({ ok: true, data });
const persist = (w, data) => (w.ok ? done(data) : fail(w.error));

/** Pure preview used by the booking form. Does not write. */
export function quoteBooking(carId, start, end) {
  const car = getCar(carId);
  if (!car) return fail('This car could not be found.');
  const bad = validateRange(start, end);
  if (bad) return fail(bad);
  if (!rangeAvailable(car, getBookings(), start, end)) return fail('The car is not available for all of those dates.');
  return done({ car, ...computeQuote(car.pricePerDay, start, end) });
}

export function requestBooking({ carId, startDate, endDate }) {
  const auth = requireRole('renter');
  if (!auth.ok) return fail(auth.error);
  const { user } = auth;
  const car = getCar(carId);
  if (!car) return fail('This car could not be found.');
  const owner = getUser(car.ownerId);
  if (car.status !== 'approved' || !owner || owner.status === 'suspended') return fail('This car is not available to book.');
  if (car.ownerId === user.id) return fail('You cannot book your own listing.');
  const q = quoteBooking(carId, startDate, endDate);
  if (!q.ok) return q;
  const clash = getBookings().some((b) => b.renterId === user.id && b.carId === carId && ['requested', ...ACTIVE].includes(b.status) && rangesOverlap(startDate, endDate, b.startDate, b.endDate));
  if (clash) return fail('You already have a request or booking for this car on those dates.');
  const now = nowISO();
  const booking = {
    id: uid('bk'), carId, renterId: user.id, ownerId: car.ownerId, startDate, endDate, days: q.data.days, pricePerDay: car.pricePerDay,
    subtotal: q.data.subtotal, fee: q.data.fee, total: q.data.total, paymentStatus: 'held',
    paymentRef: `SW-TB-${Math.random().toString(36).slice(2, 8).toUpperCase()}`, status: 'requested', createdAt: now, updatedAt: now,
  };
  const w = saveBooking(booking);
  if (w.ok) removeSession(KEYS.draft);
  return persist(w, booking);
}

function applyTransition(user, booking, to) {
  const roles = rolesOnBooking(booking, user);
  if (roles.length === 0) return fail('Not yours');
  const rule = TRANSITIONS[booking.status]?.[to];
  if (!rule) return fail(`Invalid change: a ${booking.status.replace('_', ' ')} booking cannot become ${to.replace('_', ' ')}.`);
  if (!rule.some((r) => roles.includes(r))) return fail('Your role cannot make that change.');
  if (to === 'cancelled' && booking.status === 'confirmed' && booking.startDate <= todayISO()) return fail('Too late to cancel: the rental has already started.');
  if (to === 'confirmed') {
    const car = getCar(booking.carId);
    if (!car || !rangeAvailable(car, getBookings(), booking.startDate, booking.endDate, booking.id)) return fail('Dates now overlap another confirmed booking or blocked dates.');
  }
  const paymentStatus = ['declined', 'cancelled'].includes(to) ? 'refunded' : ['completed', 'resolved'].includes(to) ? 'paid' : booking.paymentStatus;
  const next = { ...booking, status: to, paymentStatus, updatedAt: nowISO() };
  return persist(saveBooking(next), next);
}

export function transitionBooking(bookingId, to) {
  const auth = requireRole(); if (!auth.ok) return fail(auth.error);
  const booking = getBooking(bookingId); if (!booking) return fail('Booking not found.');
  if (!GENERIC_TARGETS.includes(to)) return fail('Use the dedicated action for that step.');
  return applyTransition(auth.user, booking, to);
}

export function addReview({ bookingId, rating, comment }) {
  const auth = requireRole('renter'); if (!auth.ok) return fail(auth.error);
  const booking = getBooking(bookingId); if (!booking) return fail('Booking not found.');
  if (booking.renterId !== auth.user.id) return fail('Not yours');
  if (booking.status !== 'completed') return fail('You can review only a completed trip.');
  if (getReviews().some((r) => r.bookingId === bookingId)) return fail('This trip already has a review.');
  const r = Number(rating); const c = String(comment || '').trim();
  if (!(r >= 1 && r <= 5)) return fail('Choose a rating from 1 to 5.');
  if (c.length < 10 || c.length > 500) return fail('Write a comment of 10–500 characters.');
  const t = applyTransition(auth.user, booking, 'reviewed'); if (!t.ok) return t;
  const review = { id: uid('rev'), bookingId, carId: booking.carId, renterId: booking.renterId, ownerId: booking.ownerId, rating: r, comment: c, ownerReply: '', createdAt: nowISO() };
  return persist(saveReview(review), review);
}
export function replyToReview(reviewId, reply) {
  const auth = requireRole('owner'); if (!auth.ok) return fail(auth.error);
  const rev = getReviews().find((x) => x.id === reviewId); if (!rev) return fail('Review not found.');
  if (rev.ownerId !== auth.user.id) return fail('Not yours');
  const text = String(reply || '').trim();
  if (text.length < 2 || text.length > 300) return fail('Reply must be 2–300 characters.');
  return persist(saveReview({ ...rev, ownerReply: text }), rev);
}

export function openDispute({ bookingId, reason, description }) {
  const auth = requireRole(); if (!auth.ok) return fail(auth.error);
  const booking = getBooking(bookingId); if (!booking) return fail('Booking not found.');
  const roles = rolesOnBooking(booking, auth.user);
  if (!roles.includes('renter') && !roles.includes('owner')) return fail('Not yours');
  if (booking.status !== 'in_progress') return fail('A dispute can be raised only while a rental is in progress.');
  if (!String(reason || '').trim()) return fail('Choose a reason.');
  if (String(description || '').trim().length < 10) return fail('Describe the issue in at least 10 characters.');
  const t = applyTransition(auth.user, booking, 'disputed'); if (!t.ok) return t;
  const d = { id: uid('dsp'), bookingId, openedBy: auth.user.id, reason, description: description.trim(), status: 'open', resolutionNotes: '', resolvedBy: null, replies: [], createdAt: nowISO(), resolvedAt: null };
  return persist(saveDispute(d), d);
}
export const canViewDispute = (d, user) => {
  if (!user) return false; if (hasRole(user, 'admin')) return true;
  const b = getBooking(d.bookingId); return !!b && (b.renterId === user.id || b.ownerId === user.id);
};
export function replyToDispute(disputeId, message) {
  const auth = requireRole(); if (!auth.ok) return fail(auth.error);
  const d = getDispute(disputeId); if (!d) return fail('Dispute not found.');
  if (!canViewDispute(d, auth.user) || hasRole(auth.user, 'admin')) return fail('Not yours');
  if (d.status !== 'open') return fail('This dispute is already resolved.');
  const m = String(message || '').trim(); if (m.length < 2 || m.length > 400) return fail('Reply must be 2–400 characters.');
  return persist(saveDispute({ ...d, replies: [...(d.replies || []), { by: auth.user.id, message: m, at: nowISO() }] }), d);
}
export function resolveDispute(disputeId, notes) {
  const auth = requireRole('admin'); if (!auth.ok) return fail(auth.error);
  const d = getDispute(disputeId); if (!d) return fail('Dispute not found.');
  if (d.status !== 'open') return fail('This dispute is already resolved.');
  const n = String(notes || '').trim(); if (n.length < 10) return fail('Record resolution notes of at least 10 characters.');
  const booking = getBooking(d.bookingId); if (!booking) return fail('Booking not found.');
  const t = applyTransition(auth.user, booking, 'resolved'); if (!t.ok) return t;
  return persist(saveDispute({ ...d, status: 'resolved', resolutionNotes: n, resolvedBy: auth.user.id, resolvedAt: nowISO() }), d);
}

// ---------- Listings ----------
export function validateCarInput(i) {
  const e = {}; const year = Number(i.year); const seats = Number(i.seats); const price = Number(i.pricePerDay);
  if (!String(i.make || '').trim()) e.make = 'Enter the make.';
  if (!String(i.model || '').trim()) e.model = 'Enter the model.';
  if (!Number.isInteger(year) || year < 1995 || year > new Date().getFullYear() + 1) e.year = 'Enter a year between 1995 and next year.';
  if (!['Automatic', 'Manual'].includes(i.transmission)) e.transmission = 'Choose a transmission.';
  if (!Number.isInteger(seats) || seats < 1 || seats > 15) e.seats = 'Seats must be 1–15.';
  if (!NEIGHBOURHOODS[i.neighbourhood]) e.neighbourhood = 'Choose a neighbourhood.';
  if (!(price >= 200 && price <= 50000)) e.pricePerDay = 'Daily price must be between ETB 200 and 50,000.';
  const desc = String(i.description || '').trim(); if (desc.length < 20 || desc.length > 600) e.description = 'Description must be 20–600 characters.';
  const valid = PHOTO_CHOICES.flatMap((p) => [p.a, p.b]); const interiorValid = INTERIOR_PHOTOS;
  const photos = (i.photos || []).filter((p) => valid.includes(p));
  const sidePhotos = (i.sidePhotos || []).filter((p) => valid.includes(p));
  const interiorPhotos = (i.interiorPhotos || []).filter((p) => interiorValid.includes(p));
  if (photos.length < 1) e.photos = 'Select at least one photo.';
  return { errors: e, photos, sidePhotos, interiorPhotos };
}
export function saveListing(input, carId) {
  const auth = requireRole('owner'); if (!auth.ok) return fail(auth.error);
  const { errors, photos, sidePhotos, interiorPhotos } = validateCarInput(input);
  if (Object.keys(errors).length) return fail('Fix the highlighted fields.', { errors });
  const [lat, lng] = NEIGHBOURHOODS[input.neighbourhood];
  const base = { make: input.make.trim(), model: input.model.trim(), year: Number(input.year), transmission: input.transmission, seats: Number(input.seats), city: 'Addis Ababa', neighbourhood: input.neighbourhood, latitude: lat, longitude: lng, pricePerDay: Number(input.pricePerDay), photos, sidePhotos, interiorPhotos, description: input.description.trim() };
  if (carId) {
    const car = getCar(carId); if (!car) return fail('Car not found.');
    if (car.ownerId !== auth.user.id) return fail('Not yours');
    const status = ['rejected', 'draft'].includes(car.status) ? 'pending' : car.status;
    const next = { ...car, ...base, status }; return persist(saveCar(next), next);
  }
  const car = { id: uid('car'), ownerId: auth.user.id, ...base, status: 'pending', unavailableDates: [], approvedAt: null, createdAt: nowISO() };
  return persist(saveCar(car), car);
}
export function setListingActive(carId, active) {
  const auth = requireRole('owner'); if (!auth.ok) return fail(auth.error);
  const car = getCar(carId); if (!car) return fail('Car not found.');
  if (car.ownerId !== auth.user.id) return fail('Not yours');
  if (active && car.status !== 'inactive') return fail('Only inactive listings can be reactivated.');
  if (!active && !['approved', 'pending'].includes(car.status)) return fail('Only live or pending listings can be deactivated.');
  const next = { ...car, status: active ? (car.approvedAt ? 'approved' : 'pending') : 'inactive' };
  return persist(saveCar(next), next);
}
export function setUnavailableDates(carId, dates) {
  const auth = requireRole('owner'); if (!auth.ok) return fail(auth.error);
  const car = getCar(carId); if (!car) return fail('Car not found.');
  if (car.ownerId !== auth.user.id) return fail('Not yours');
  const clean = [...new Set((dates || []).filter(isISODate))].sort();
  return persist(saveCar({ ...car, unavailableDates: clean }), clean);
}
export function moderateListing(carId, decision) {
  const auth = requireRole('admin'); if (!auth.ok) return fail(auth.error);
  if (!['approved', 'rejected'].includes(decision)) return fail('Invalid decision.');
  const car = getCar(carId); if (!car) return fail('Car not found.');
  if (car.status !== 'pending') return fail('Only pending listings can be moderated.');
  const next = { ...car, status: decision, approvedAt: decision === 'approved' ? nowISO() : car.approvedAt };
  return persist(saveCar(next), next);
}

// ---------- Admin ----------
export function setUserStatus(userId, status) {
  const auth = requireRole('admin'); if (!auth.ok) return fail(auth.error);
  if (!['active', 'suspended'].includes(status)) return fail('Invalid status.');
  const u = getUser(userId); if (!u) return fail('User not found.');
  if (u.id === auth.user.id || hasRole(u, 'admin')) return fail('Admin accounts cannot be suspended.');
  return persist(saveUser({ ...u, status }), u);
}
export function createAnnouncement({ title, message }) {
  const auth = requireRole('admin'); if (!auth.ok) return fail(auth.error);
  const t = String(title || '').trim(); const m = String(message || '').trim();
  if (t.length < 3 || t.length > 80) return fail('Title must be 3–80 characters.');
  if (m.length < 5 || m.length > 300) return fail('Message must be 5–300 characters.');
  const a = { id: uid('ann'), title: t, message: m, active: true, createdAt: nowISO(), createdBy: auth.user.id };
  return persist(saveAnnouncement(a), a);
}
export function setAnnouncementActive(id, active) {
  const auth = requireRole('admin'); if (!auth.ok) return fail(auth.error);
  const a = getAnnouncements().find((x) => x.id === id);
  if (!a) return fail('Announcement not found.');
  return persist(saveAnnouncement({ ...a, active: !!active }), a);
}
export { getCars, getUsers };
