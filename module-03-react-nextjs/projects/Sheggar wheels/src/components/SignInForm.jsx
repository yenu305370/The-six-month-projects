'use client';
import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Field, Alert } from './ui';
import { useDb } from '@/lib/hooks';
import { getUsers } from '@/lib/db';
import { signInAsDemo, signInWithEmail, safeReturnPath } from '@/lib/auth';
import { useToast } from './Providers';

export default function SignInForm() {
  const router = useRouter(); const sp = useSearchParams(); const toast = useToast();
  const raw = sp.get('next'); const next = safeReturnPath(raw, '/');
  const { data: users } = useDb(() => getUsers(), []);
  const [email, setEmail] = useState(''); const [err, setErr] = useState('');
  const finish = (result) => { if (!result.ok) { setErr(result.error); return; } toast(`Signed in as ${result.user.name}.`); router.push(next); };
  return (
    <div className="container page" style={{ maxWidth: 860 }}>
      <h1>Sign in</h1>
      {raw && <Alert type="info">Please sign in to continue{next === '/' && raw !== '/' ? '' : <> to <code>{next}</code></>}.</Alert>}
      <p className="muted" style={{ marginTop: '1rem' }}>There are no passwords: choose a sample account below or enter its email.</p>
      <form className="card stack" onSubmit={(event) => { event.preventDefault(); finish(signInWithEmail(email)); }} noValidate>
        <Field id="email" label="Account email" error={err}><input id="email" type="email" className="input" autoComplete="email" value={email} onChange={(event) => { setEmail(event.target.value); setErr(''); }} aria-invalid={!!err} aria-describedby={err ? 'email-err' : undefined} /></Field>
        <div><button className="btn btn-primary" type="submit">Sign in</button></div>
      </form>
      <h2 style={{ marginTop: '2rem' }}>Sample accounts</h2>
      <div className="grid-cards">
        {(users || []).map((user) => <div key={user.id} className="card flat stack">
          <div><strong>{user.name}</strong><div className="muted small">{user.email}</div></div>
          <div className="tags">{user.roles.map((role) => <span key={role} className="tag">{role}</span>)}{user.status === 'suspended' && <span className="badge b-red">Suspended</span>}</div>
          <button className="btn btn-sm" onClick={() => finish(signInAsDemo(user.id))}>Sign in as {user.name.split(' ')[0]}</button>
        </div>)}
      </div>
    </div>
  );
}
