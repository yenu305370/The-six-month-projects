
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export async function login(formData) {
  const email = formData.get('email');
  const password = formData.get('password');
  const nextParam = formData.get('next') || '/';

  if (!email || !password) {
    return { success: false, error: 'Email and password are required' };
  }

  let token = null;
  if (email === 'user@example.com' && password === 'password123') {
    token = 'valid_token_user';
  } else if (email === 'staff@example.com' && password === 'password123') {
    token = 'valid_token_staff';
  }

  if (!token) {
    return { success: false, error: 'Invalid credentials' };
  }

  const cookieStore = await cookies();
  cookieStore.set('session_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  });

  let targetUrl = '/';
  if (nextParam.startsWith('/') && !nextParam.startsWith('//')) {
    targetUrl = nextParam;
  }

  redirect(targetUrl);
}

export async function logout() {
  const cookieStore = await cookies();
  cookieStore.delete('session_token');
  redirect('/signin');
}