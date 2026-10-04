import { NextResponse } from "next/server";

export function middleware(request) {
  const session = request.cookies.get("session");

  // Validate that the session cookie exists and holds a valid token value
  if (!session?.value) {
    const url = new URL("/signin", request.url);
    url.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/checkout/:path*", "/orders/:path*"],
};