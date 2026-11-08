import { cookies } from 'next/headers';

const SESSION_COOKIE_NAME = 'addis_session';

export async function getSession() {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME);

  if (!sessionCookie?.value) {
    return null;
  }

  try {
    return JSON.parse(sessionCookie.value);
  } catch {
    return null;
  }
}

export async function setSession(user) {
  const cookieStore = await cookies();
  const payload = JSON.stringify({
    userId: user.id,
    email: user.email,
    role: user.role || 'customer', // 'customer' | 'staff'
  });

  cookieStore.set(SESSION_COOKIE_NAME, payload, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
}

export async function clearSession() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function requireAuth() {
  const session = await getSession();
  if (!session) {
    throw new Error('Unauthorized');
  }
  return session;
}

export async function requireStaff() {
  const session = await requireAuth();
  if (session.role !== 'staff') {
    throw new Error('Forbidden: Staff role required');
  }
  return session;
}