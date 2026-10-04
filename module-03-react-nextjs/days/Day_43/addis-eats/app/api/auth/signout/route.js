import { NextResponse } from 'next/server';

export async function POST() {
  try {
    const response = NextResponse.json(
      { message: 'Sign-out successful' },
      { status: 200 }
    );

    // Clear the authentication cookie
    response.cookies.set({
      name: 'token',
      value: '',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 0, // Clears the cookie immediately
    });

    return response;
  } catch (error) {
    console.error('Sign-out error:', error);
    return NextResponse.json(
      { error: 'Failed to sign out.' },
      { status: 500 }
    );
  }
}