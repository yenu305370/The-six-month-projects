import { cookies } from 'next/headers';

export async function getSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get('session_token')?.value;

  if (!token) return null;

  if (token === 'valid_token_user') {
    return { id: 'usr_123', email: 'user@example.com', name: 'Yenenesh Shaka', role: 'customer' };
  }
  if (token === 'valid_token_staff') {
    return { id: 'usr_456', email: 'staff@example.com', name: 'Executive Chef', role: 'staff' };
  }

  return null;
}

export async function requireAuth() {
  const session = await getSession();
  if (!session) {
    throw new Error('UNAUTHORIZED');
  }
  return session;
}