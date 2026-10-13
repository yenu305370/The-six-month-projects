'use client';

import { useActionState } from 'react';
import { register } from '@/actions/auth';

const initialState = { error: '' };

export default function SignUpForm() {
  const [state, formAction, pending] = useActionState(register, initialState);

  return (
    <>
      {state?.error && (
        <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-semibold text-rose-700">
          {state.error}
        </p>
      )}
      <form action={formAction} className="space-y-4">
        <div className="space-y-1">
          <label htmlFor="name" className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Full name</label>
          <input id="name" name="name" type="text" required minLength={2} maxLength={80} autoComplete="name" className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20" />
        </div>
        <div className="space-y-1">
          <label htmlFor="email" className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Email address</label>
          <input id="email" name="email" type="email" required autoComplete="email" placeholder="name@example.com" className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20" />
        </div>
        <div className="space-y-1">
          <label htmlFor="password" className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Password</label>
          <input id="password" name="password" type="password" required minLength={8} maxLength={128} autoComplete="new-password" className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20" />
        </div>
        <div className="space-y-1">
          <label htmlFor="confirmPassword" className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Confirm password</label>
          <input id="confirmPassword" name="confirmPassword" type="password" required minLength={8} maxLength={128} autoComplete="new-password" className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20" />
        </div>
        <button type="submit" disabled={pending} className="mt-2 w-full rounded-xl bg-orange-600 py-3 text-xs font-extrabold uppercase tracking-wider text-white shadow-sm transition-colors hover:bg-orange-700 disabled:opacity-50">
          {pending ? 'Creating account…' : 'Create account'}
        </button>
      </form>
    </>
  );
}
