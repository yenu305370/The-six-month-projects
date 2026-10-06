import { NextResponse } from 'next/server';
import { COOKIE_NAME, encodeSession } from '@/lib/session';

function normalizeRole(value) {
  const v = String(value || '').toLowerCase();
  return v.includes('staff') || v.includes('kitchen') ? 'staff' : 'customer';
}

function isValidEmail(email) {
  const at = email.indexOf('@');
  return (
    email.length <= 254 &&
    !/\s/.test(email) &&
    at > 0 &&
    at === email.lastIndexOf('@') &&
    email.indexOf('.', at) > at + 1 &&
    !email.endsWith('.')
  );
}

export async function POST(request) {
  try {
    const body = await request.json();
    const email = String(body?.email || '').trim().toLowerCase();
    const role = normalizeRole(body?.role);

    if (!isValidEmail(email)) {
      return NextResponse.json({ ok: false, error: 'Enter a valid email address.' }, { status: 400 });
    }

    const token = encodeSession({ email, role });
    const destination = role === 'staff' ? '/kitchen' : '/menu';

    const response = NextResponse.json({ ok: true, email, role, redirect: destination });

    response.cookies.set(COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    console.error('Signin error:', error);
    return NextResponse.json({ ok: false, error: 'Failed to process request.' }, { status: 500 });
  }
}