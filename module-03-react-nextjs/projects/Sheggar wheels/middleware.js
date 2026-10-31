import { NextResponse } from 'next/server';

const COOKIE = 'sheggar_session_v1';

function readSession(request) {
  const value = request.cookies.get(COOKIE)?.value;
  if (!value) return null;
  try {
    return JSON.parse(decodeURIComponent(value));
  } catch {
    return null;
  }
}

export function middleware(request) {
  const { pathname } = request.nextUrl;
  const session = readSession(request);
  let role = null;

  if (pathname.startsWith('/admin')) role = 'admin';
  else if (pathname.startsWith('/owner')) role = 'owner';
  else if (pathname === '/dashboard' || pathname === '/bookings' || pathname.startsWith('/bookings/') || pathname === '/checkout') role = 'renter';

  if (!role) return NextResponse.next();

  if (!session?.userId) {
    const signInUrl = new URL('/signin', request.url);
    signInUrl.searchParams.set('next', pathname + request.nextUrl.search);
    return NextResponse.redirect(signInUrl);
  }

  if (session.status === 'suspended') {
    return NextResponse.redirect(new URL('/?blocked=1', request.url));
  }

  if (!Array.isArray(session.roles) || !session.roles.includes(role)) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/owner/:path*', '/dashboard', '/bookings/:path*', '/checkout'],
};
