import { NextResponse } from 'next/server';
import { destroySession } from '@/lib/session';

export async function POST(request) {
  try {
    await destroySession();

    // Check if request expects JSON (e.g. from fetch() / client component)
    const acceptHeader = request.headers.get('accept') || '';
    if (acceptHeader.includes('application/json')) {
      return NextResponse.json({ success: true }, { status: 200 });
    }

    // Otherwise redirect to the signin page (e.g. from a standard HTML form submission)
    const signinUrl = new URL('/signin', request.url);
    return NextResponse.redirect(signinUrl, { status: 303 });
  } catch (error) {
    console.error('Sign-out error:', error);
    return NextResponse.json({ error: 'Failed to sign out' }, { status: 500 });
  }
}