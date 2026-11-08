import { NextResponse } from 'next/server';
import { setSession } from '@/lib/session';

export async function POST(request) {
  try {
    const { email, role } = await request.json();
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const normalizedRole = role === 'staff' ? 'staff' : 'customer';

    if (!normalizedEmail) {
      return NextResponse.json({ success: false, error: 'Email is required.' }, { status: 400 });
    }

    await setSession({ id: normalizedEmail, email: normalizedEmail, role: normalizedRole });
    return NextResponse.json({ success: true, email: normalizedEmail, role: normalizedRole });
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid sign-in request.' }, { status: 400 });
  }
}