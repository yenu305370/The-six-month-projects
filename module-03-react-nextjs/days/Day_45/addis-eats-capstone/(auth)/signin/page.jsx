import { login } from '@/actions/auth';

export const metadata = {
  title: 'Sign In | Addis Eats',
  description: 'Sign in to access your order history and checkout.',
};

export default async function SignInPage({ searchParams }) {
  const params = await searchParams;
  const next = params?.next || '/';

  return (
    <main className="max-w-md mx-auto my-16 p-8 border border-slate-200/80 rounded-2xl shadow-sm bg-white">
      <h1 className="text-2xl font-bold mb-6 text-slate-900">Sign In</h1>
      <form action={login} className="space-y-4">
        <input type="hidden" name="next" value={next} />
        <div>
          <label htmlFor="email" className="block text-xs font-bold text-slate-700 mb-1">
            Email
          </label>
          <input
            id="email"
            type="email"
            name="email"
            required
            className="w-full p-2.5 border border-slate-200 rounded-xl text-xs"
            placeholder="user@example.com"
          />
        </div>
        <div>
          <label htmlFor="password" className="block text-xs font-bold text-slate-700 mb-1">
            Password
          </label>
          <input
            id="password"
            type="password"
            name="password"
            required
            className="w-full p-2.5 border border-slate-200 rounded-xl text-xs"
            placeholder="••••••••"
          />
        </div>
        <button
          type="submit"
          className="w-full bg-amber-500 hover:bg-amber-600 text-white font-bold py-3 rounded-xl transition-colors text-xs"
        >
          Sign In
        </button>
      </form>
    </main>
  );
}