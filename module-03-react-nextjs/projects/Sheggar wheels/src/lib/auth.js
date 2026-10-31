// Demo authentication stores only a user ID in sessionStorage; it is not production security.
import { KEYS, readSession, writeSession, removeSession } from './storage';
import { getUser, getUsers, saveUser } from './db';
import { uid } from './ids';
import { nowISO } from './format';

function writeAuthCookie(session, user) {
  if (typeof document === 'undefined') return;
  const value = encodeURIComponent(JSON.stringify({ userId: session.userId, roles: user.roles || [], status: user.status || 'active' }));
  document.cookie = `sheggar_session_v1=${value}; Path=/; SameSite=Lax`;
}

function clearAuthCookie() {
  if (typeof document !== 'undefined') document.cookie = 'sheggar_session_v1=; Path=/; Max-Age=0; SameSite=Lax';
}

export const hasRole = (user, role) => !!user && Array.isArray(user.roles) && user.roles.includes(role);

function isValidEmail(value) {
  const at = value.indexOf('@');
  if (at <= 0 || at !== value.lastIndexOf('@') || /\s/.test(value)) return false;
  const domainLabels = value.slice(at + 1).split('.');
  return domainLabels.length > 1 && domainLabels.every((label) => label.length > 0);
}

export function getCurrentSession() {
  const session = readSession(KEYS.session, null);
  return session && typeof session.userId === 'string' ? session : null;
}

export function getCurrentUser() {
  const session = getCurrentSession();
  return session ? getUser(session.userId) : null;
}

export function signInAsDemo(userId) {
  const user = getUser(userId);
  if (!user) return { ok: false, error: 'That account could not be found.' };
  const session = { userId: user.id, signedInAt: nowISO(), mode: 'demo' };
  const result = writeSession(KEYS.session, session);
  if (result.ok) writeAuthCookie(session, user);
  return result.ok ? { ok: true, user } : { ok: false, error: result.error };
}

export function signInWithEmail(email) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  if (!normalizedEmail) return { ok: false, error: 'Enter an email address.' };
  if (!isValidEmail(normalizedEmail)) return { ok: false, error: 'Enter a valid email address.' };
  const user = getUsers().find((item) => item.email.toLowerCase() === normalizedEmail);
  if (!user) return { ok: false, error: 'No account uses that email. Check the address or create an account.' };
  return signInAsDemo(user.id);
}

export function signOut() {
  removeSession(KEYS.session);
  removeSession(KEYS.draft);
  clearAuthCookie();
}

export function signUp({ name, email, phone, wantsOwner }) {
  const errors = {};
  const normalizedName = String(name || '').trim();
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const normalizedPhone = String(phone || '').trim();
  if (normalizedName.length < 2) errors.name = 'Enter your full name.';
  if (!isValidEmail(normalizedEmail)) errors.email = 'Enter a valid email address.';
  else if (getUsers().some((user) => user.email.toLowerCase() === normalizedEmail)) errors.email = 'That email is already in use.';
  if (!/^\+?[0-9 ]{9,15}$/.test(normalizedPhone)) errors.phone = 'Enter a phone number with 9–15 digits.';
  if (Object.keys(errors).length) return { ok: false, errors };
  const user = { id: uid('u'), name: normalizedName, email: normalizedEmail, phone: normalizedPhone, roles: wantsOwner ? ['renter', 'owner'] : ['renter'], status: 'active', createdAt: nowISO() };
  const result = saveUser(user);
  if (!result.ok) return { ok: false, errors: { form: result.error } };
  return signInAsDemo(user.id);
}

export function requireRole(role) {
  const user = getCurrentUser();
  if (!user) return { ok: false, error: 'Not signed in' };
  if (user.status === 'suspended') return { ok: false, error: 'Account suspended. Actions are blocked.' };
  if (role && !hasRole(user, role)) return { ok: false, error: `This needs a ${role} account.` };
  return { ok: true, user };
}

export function safeReturnPath(value, fallback = '/') {
  if (typeof value !== 'string') return fallback;
  const path = value.trim();
  if (!path.startsWith('/') || path.startsWith('//') || path.includes('\\') || /[\u0000-\u001f]/.test(path)) return fallback;
  try {
    const url = new URL(path, 'http://safe.invalid');
    return url.origin === 'http://safe.invalid' ? url.pathname + url.search + url.hash : fallback;
  } catch { return fallback; }
}
