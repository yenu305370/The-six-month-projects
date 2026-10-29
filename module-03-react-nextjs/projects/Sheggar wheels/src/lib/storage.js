// Safe JSON access to the browser cache and sessionStorage (tab session state).
export const KEYS = {
  users: 'sw_users_v1',
  cars: 'sw_cars_v1',
  bookings: 'sw_bookings_v1',
  reviews: 'sw_reviews_v1',
  disputes: 'sw_disputes_v1',
  announcements: 'sw_announcements_v1',
  session: 'sw_session_v1', // sessionStorage
  draft: 'sw_checkout_draft_v1', // sessionStorage
};
export const CHANGE = 'sw:change';
const corrupt = new Set();
export const getCorruptKeys = () => [...corrupt];

function store(type) {
  try { return typeof window !== 'undefined' ? window[type] : null; } catch { return null; }
}
const notify = () => { if (typeof window !== 'undefined') window.dispatchEvent(new Event(CHANGE)); };

/** Read + parse JSON safely. Missing or malformed values return `fallback`; malformed keys are flagged. */
export function readStorage(key, fallback, type = 'localStorage') {
  const s = store(type);
  if (!s) return fallback;
  try {
    const raw = s.getItem(key);
    if (raw === null) return fallback;
    const value = JSON.parse(raw);
    corrupt.delete(key);
    return value;
  } catch {
    corrupt.add(key);
    return fallback;
  }
}

/** Read a list of records; non-arrays and records without a string id are discarded and flagged. */
export function readList(key) {
  const v = readStorage(key, []);
  if (!Array.isArray(v)) { corrupt.add(key); return []; }
  const clean = v.filter((r) => r && typeof r === 'object' && typeof r.id === 'string');
  if (clean.length !== v.length) corrupt.add(key);
  return clean;
}

/** Serialize + save. Handles quota/unavailable storage and returns { ok, error }. */
export function writeStorage(key, value, type = 'localStorage') {
  const s = store(type);
  if (!s) return { ok: false, error: 'Browser storage is unavailable.' };
  try {
    s.setItem(key, JSON.stringify(value));
    corrupt.delete(key);
    notify();
    return { ok: true };
  } catch {
    return { ok: false, error: 'Could not save: browser storage is full or blocked.' };
  }
}
export function removeStorage(key, type = 'localStorage') {
  const s = store(type);
  try { s?.removeItem(key); } catch {}
  corrupt.delete(key);
  notify();
}
export const readSession = (key, fallback = null) => readStorage(key, fallback, 'sessionStorage');
export const writeSession = (key, value) => writeStorage(key, value, 'sessionStorage');
export const removeSession = (key) => removeStorage(key, 'sessionStorage');
export const hasRaw = (key) => { try { return store('localStorage')?.getItem(key) !== null; } catch { return false; } };
