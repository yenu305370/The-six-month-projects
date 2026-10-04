import { cookies } from 'next/headers';

const COOKIE_NAME = 'addis_session';

export function encodeSession(session) {
  return Buffer.from(JSON.stringify(session)).toString('base64url');
}

export async function getSession() {
  const store = await cookies();
  const raw = store.get(COOKIE_NAME)?.value;
  if (!raw) return null;

  try {
    const data = JSON.parse(Buffer.from(raw, 'base64url').toString('utf8'));
    if (!data.email || !['customer', 'staff'].includes(data.role)) return null;
    return { email: data.email, role: data.role };
  } catch {
    return null;
  }
}

export { COOKIE_NAME };