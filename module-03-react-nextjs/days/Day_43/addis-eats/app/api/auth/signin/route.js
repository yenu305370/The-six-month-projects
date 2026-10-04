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

async function readCredentials(request, isJson) {
  if (isJson) {
    const body = await request.json();
    return { email: body.email, role: body.role };
  }
  const form = await request.formData();
  return { email: form.get('email'), role: form.get('role') };
}

export async function POST(request) {
  const isJson = (request.headers.get('content-type') || '').includes('application/json');

  let credentials;
  try {
    credentials = await readCredentials(request, isJson);
  } catch {
    return isJson
      ? NextResponse.json({ ok: false, error: 'Invalid request' }, { status: 400 })
      : NextResponse.redirect(new URL('/signin', request.url), 303);
  }

  const email = String(credentials.email || '').trim().toLowerCase();
  const role = normalizeRole(credentials.role);

  if (!isValidEmail(email)) {
    return isJson
      ? NextResponse.json({ ok: false, error: 'Enter a valid email address' }, { status: 400 })
      : NextResponse.redirect(new URL('/signin', request.url), 303);
  }

  const destination = role === 'staff' ? '/kitchen' : '/menu';
  const response = isJson
    ? NextResponse.json({ ok: true, email, role, redirect: destination })
    : NextResponse.redirect(new URL(destination, request.url), 303);

  response.cookies.set(COOKIE_NAME, encodeSession({ email, role }), {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });

  return response;
}