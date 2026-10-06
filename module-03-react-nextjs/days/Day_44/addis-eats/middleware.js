import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

const SECRET_KEY = process.env.SESSION_SECRET || 'your-default-secure-secret-key-32-chars-min';
const key = new TextEncoder().encode(SECRET_KEY);
const COOKIE_NAME = 'addis_eats_session';

export async function middleware(request) {
  const { pathname, search } = request.nextUrl;
  const token = request.cookies.get(COOKIE_NAME)?.value;

  let session = null;
  if (token) {
    try {
      const { payload } = await jwtVerify(token, key, { algorithms: ['HS256'] });
      session = payload;
    } catch {
      session = null;
    }
  }

  // Not signed in -> redirect to /signin with destination
  if (!session) {
    const destination = `${pathname}${search}`;
    const signinUrl = new URL('/signin', request.url);
    signinUrl.searchParams.set('next', destination);
    return NextResponse.redirect(signinUrl);
  }

  // Staff-only route check
  if (pathname.startsWith('/kitchen') && session.role !== 'staff') {
    return NextResponse.redirect(new URL('/orders', request.url));
  }

  return NextResponse.next();
}

// Narrow matcher covering only the designated protected routes
export const config = {
  matcher: ['/checkout/:path*', '/orders/:path*', '/kitchen/:path*'],
};