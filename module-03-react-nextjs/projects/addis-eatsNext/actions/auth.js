'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { createSessionToken, destroySessionCookie, setSessionCookie } from '@/lib/auth';
import { registerCustomer, verifyRegisteredCustomer } from '@/lib/db/users';

// Standard demo credentials available as guaranteed fallbacks
const DEMO_CREDENTIALS = {
  customer: {
    email: 'user@example.com',
    password: 'password123',
  },
  staff: {
    email: 'staff@example.com',
    password: 'password123',
  },
};

function getAccounts() {
  const accounts = [];
  const isDevelopment = process.env.NODE_ENV !== 'production';
  const customerEmail = process.env.ADDIS_CUSTOMER_EMAIL ||
    (isDevelopment ? DEMO_CREDENTIALS.customer.email : '');
  const customerPassword = process.env.ADDIS_CUSTOMER_PASSWORD ||
    (isDevelopment ? DEMO_CREDENTIALS.customer.password : '');
  const staffEmail = process.env.ADDIS_STAFF_EMAIL ||
    (isDevelopment ? DEMO_CREDENTIALS.staff.email : '');
  const staffPassword = process.env.ADDIS_STAFF_PASSWORD ||
    (isDevelopment ? DEMO_CREDENTIALS.staff.password : '');

  if (customerEmail && customerPassword) {
    accounts.push({
      email: customerEmail.trim().toLowerCase(),
      password: customerPassword,
      id: 'usr_123',
      name: 'Demo Customer',
      role: 'customer',
    });
  }

  if (staffEmail && staffPassword) {
    accounts.push({
      email: staffEmail.trim().toLowerCase(),
      password: staffPassword,
      id: 'usr_456',
      name: 'Demo Staff',
      role: 'staff',
    });
  }

  return accounts;
}
function safeRedirectPath(value) {
  if (typeof value !== 'string') return '/';
  try {
    const destination = new URL(value, 'https://addis-eats.local');
    if (
      destination.origin !== 'https://addis-eats.local' ||
      !value.startsWith('/') ||
      value.startsWith('//')
    ) {
      return '/';
    }
    return `${destination.pathname}${destination.search}${destination.hash}`;
  } catch {
    return '/';
  }
}

export async function login(_previousState, formData) {
  const email = formData.get('email');
  const password = formData.get('password');

  if (
    typeof email !== 'string' ||
    typeof password !== 'string' ||
    !email.trim() ||
    !password
  ) {
    return { error: 'Email and password are required.' };
  }

  const normalizedEmail = email.trim().toLowerCase();
  const accounts = getAccounts();

  let user = accounts.find(
    (account) =>
      account.email === normalizedEmail && account.password === password
  );

  if (!user) user = await verifyRegisteredCustomer(normalizedEmail, password);

  if (!user) {
    return { error: 'Invalid email or password.' };
  }

  const cookieStore = await cookies();
  cookieStore.set('session_token', createSessionToken(user), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });

  redirect(safeRedirectPath(formData.get('next')));
}

export async function register(_previousState, formData) {
  const name = formData.get('name');
  const email = formData.get('email');
  const password = formData.get('password');
  const confirmPassword = formData.get('confirmPassword');

  if ([name, email, password, confirmPassword].some((value) => typeof value !== 'string')) {
    return { error: 'Please complete every field.' };
  }
  if (name.trim().length < 2 || name.trim().length > 80) {
    return { error: 'Name must be between 2 and 80 characters.' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return { error: 'Enter a valid email address.' };
  }
  if (password.length < 8 || password.length > 128) {
    return { error: 'Password must be between 8 and 128 characters.' };
  }
  if (password !== confirmPassword) {
    return { error: 'Passwords do not match.' };
  }
  if (getAccounts().some((account) => account.email === email.trim().toLowerCase())) {
    return { error: 'An account with this email already exists. Sign in instead.' };
  }

  const account = await registerCustomer({ name, email, password });
  if (account.error) return account;

  await setSessionCookie(account.user);
  redirect('/orders');
}

export async function logout() {
  await destroySessionCookie();
  redirect('/signin');
}
