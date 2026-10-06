import { redirect } from 'next/navigation';
import { createSession, getSession } from '@/lib/session';

// --- Server Action at Outer Scope ---
async function handleSignIn(formData) {
  'use server';

  const email = formData.get('email');
  const password = formData.get('password');
  const targetNext = formData.get('next');

  // Open-redirect protection check
  const isTargetValid =
    typeof targetNext === 'string' &&
    targetNext.startsWith('/') &&
    !targetNext.startsWith('//');
  const destination = isTargetValid ? targetNext : '/orders';

  // Authentication check
  let user = null;
  if (email === 'staff@addiseats.com' && password === 'staff123') {
    user = { id: 'usr_staff_01', email, role: 'staff' };
  } else if (email === 'user@addiseats.com' && password === 'user123') {
    user = { id: 'usr_customer_01', email, role: 'customer' };
  }

  if (!user) {
    redirect(`/signin?error=invalid_credentials&next=${encodeURIComponent(destination)}`);
  }

  await createSession(user);
  redirect(destination);
}

// --- Page Component ---
export default async function SignInPage({ searchParams }) {
  const params = await searchParams;
  const session = await getSession();

  // Validate next param for initial redirection if already logged in
  const rawNext = params?.next || '/orders';
  const isValidNext =
    typeof rawNext === 'string' &&
    rawNext.startsWith('/') &&
    !rawNext.startsWith('//');
  const safeNext = isValidNext ? rawNext : '/orders';

  if (session) {
    redirect(safeNext);
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <form action={handleSignIn} className="w-full max-w-md space-y-4 rounded-lg border p-6 shadow-sm">
        <h1 className="text-xl font-bold">Sign In to Addis Eats</h1>

        {params?.error && (
          <p className="text-sm text-red-600">Invalid email or password.</p>
        )}

        <input type="hidden" name="next" value={safeNext} />

        <div>
          <label htmlFor="email" className="block text-sm font-medium">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            required
            placeholder="user@addiseats.com"
            className="w-full rounded border p-2 text-sm"
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            required
            className="w-full rounded border p-2 text-sm"
          />
        </div>

        <button
          type="submit"
          className="w-full rounded bg-emerald-600 py-2 text-white font-medium hover:bg-emerald-700"
        >
          Sign In
        </button>
      </form>
    </div>
  );
}