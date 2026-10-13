import SignUpForm from './SignUpForm';

export const metadata = {
  title: 'Create an account',
  description: 'Create your Addis Eats customer account to place and track orders.',
};

export default function SignUpPage() {
  return (
    <main className="flex min-h-[calc(100vh-5rem)] items-center justify-center bg-orange-50/40 p-6">
      <div className="w-full max-w-md space-y-6 rounded-3xl border border-orange-100 bg-white p-8 shadow-[0_24px_80px_rgba(124,45,18,0.1)]">
        <div className="space-y-1.5 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-600 text-2xl font-black text-white shadow-md">AE</div>
          <h1 className="pt-2 text-2xl font-black tracking-tight text-slate-900">Create your account</h1>
          <p className="text-xs font-medium text-slate-500">Sign up to order and keep track of your Addis Eats deliveries.</p>
        </div>
        <SignUpForm />
        {process.env.NODE_ENV !== 'production' && (
          <aside className="rounded-2xl border border-orange-200 bg-orange-50 p-4 text-sm text-orange-950">
            <h2 className="font-bold">Demo customer account</h2>
            <p className="mt-2">Email: <strong>user@example.com</strong></p>
            <p>Password: <strong>password123</strong></p>
            <p className="mt-2 text-xs text-orange-800">These credentials are for signing in to the existing demo account. Use another email to create a new account.</p>
          </aside>
        )}
      </div>
    </main>
  );
}
