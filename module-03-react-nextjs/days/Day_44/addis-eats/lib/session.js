import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';

const SECRET_KEY = process.env.SESSION_SECRET || 'your-default-secure-secret-key-32-chars-min';
const key = new TextEncoder().encode(SECRET_KEY);

export const COOKIE_NAME = 'addis_eats_session';

/**
 * Encrypts/encodes payload into a signed JWT string
 */
export async function encrypt(payload) {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(key);
}

// Export encodeSession as an alias for encrypt to satisfy the signin route import
export const encodeSession = encrypt;

/**
 * Decrypts/decodes and verifies the JWT string
 */
export async function decrypt(input) {
  try {
    const { payload } = await jwtVerify(input, key, {
      algorithms: ['HS256'],
    });
    return payload;
  } catch {
    return null;
  }
}

// Export decodeSession as an alias for decrypt
export const decodeSession = decrypt;

/**
 * Creates and sets the session cookie directly
 */
export async function createSession(user) {
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const sessionToken = await encodeSession({
    userId: user.id,
    email: user.email,
    role: user.role || 'customer',
  });

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, sessionToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    expires: expiresAt,
    path: '/',
  });
}

/**
 * Reads and validates session on any server surface
 */
export async function getSession() {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(COOKIE_NAME)?.value;
  if (!sessionCookie) return null;
  return await decodeSession(sessionCookie);
}

/**
 * Clears the session cookie on sign-out
 */
export async function destroySession() {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 0,
    path: '/',
  });
}