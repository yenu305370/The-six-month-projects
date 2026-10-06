'use server';

import { redirect } from 'next/navigation';
import { createSession } from '@/lib/session';

export async function handleSignIn(formData) {
  const email = formData.get('email');
  const password = formData.get('password');
  const targetNext = formData.get('next');

  const isTargetValid =
    typeof targetNext === 'string' &&
    targetNext.startsWith('/') &&
    !targetNext.startsWith('//');
  const destination = isTargetValid ? targetNext : '/orders';

  let user = null;
  if (email === 'staff@addiseats.com' && password === 'staff123') {
    user = { id: 'usr_staff_01', email, role: 'staff' };
  } else if (email === 'user@addiseats.com' && password === 'user123') {
    user = { id: 'usr_customer_01', email, role: 'customer' };
  }

  if (!user) {
    redirect(`/signin?error=invalid_credentials&next=${encodeURIComponent(destination)}`);
  }

  await createSession(user);
  redirect(destination);
}