import { NextResponse } from 'next/server';

export function middleware(request) {
  const { pathname } = request.nextUrl;
  const sessionCookie = request.cookies.get('addis_session');

  // 1. Missing cookie -> redirect to sign-in with destination query
  if (!sessionCookie?.value) {
    const signInUrl = new URL('/signin', request.url);
    signInUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(signInUrl);
  }

  // 2. Validate payload format
  let session = null;
  try {
    session = JSON.parse(sessionCookie.value);
  } catch {
    const signInUrl = new URL('/signin', request.url);
    signInUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(signInUrl);
  }

  // 3. Staff-only protection for /kitchen
  if (pathname.startsWith('/kitchen') && session.role !== 'staff') {
    return NextResponse.redirect(new URL('/unauthorized', request.url));
  }

  return NextResponse.next();
}

// Targeted matcher strictly for protected routes
export const config = {
  matcher: ['/checkout/:path*', '/orders/:path*', '/kitchen/:path*'],
};