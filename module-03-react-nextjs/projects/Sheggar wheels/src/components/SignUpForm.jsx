'use client';
import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Field, Alert } from './ui';
import { signUp, safeReturnPath } from '@/lib/auth';
import { useToast } from './Providers';

export default function SignUpForm() {
  const router = useRouter(); const sp = useSearchParams(); const toast = useToast();
  const next = safeReturnPath(sp.get('next'), '/dashboard');
  const isListingFlow = next === '/owner/cars/new';
  const [values, setValues] = useState({ name: '', email: '', phone: '', wantsOwner: isListingFlow }); const [errors, setErrors] = useState({});
  const set = (key) => (event) => setValues({ ...values, [key]: event.target.type === 'checkbox' ? event.target.checked : event.target.value });
  const submit = (event) => {
    event.preventDefault();
    const result = signUp(values);
    if (!result.ok) { setErrors(result.errors || { form: result.error }); return; }
    toast('Account created.');
    router.push(next);
  };
  const field = (id, label, type = 'text', autocomplete) => (
    <Field id={id} label={label} error={errors[id]}>
      <input id={id} type={type} className="input" autoComplete={autocomplete} value={values[id]} onChange={set(id)} aria-invalid={!!errors[id]} aria-describedby={errors[id] ? `${id}-err` : undefined} />
    </Field>
  );
  return (
    <div className="container page" style={{ maxWidth: 560 }}>
      <h1>Create an account</h1>
      <p className="muted">No password is needed and nothing leaves your browser. New accounts are renters; tick the box to also list cars.</p>
      <form className="card stack" onSubmit={submit} noValidate>
        {errors.form && <Alert type="error">{errors.form}</Alert>}
        {field('name', 'Full name', 'text', 'name')}{field('email', 'Email', 'email', 'email')}{field('phone', 'Phone number', 'tel', 'tel')}
        <label className="check"><input type="checkbox" checked={values.wantsOwner} onChange={set('wantsOwner')} /> I also want to list my own cars</label>
        <div><button className="btn btn-primary" type="submit">Create account</button></div>
      </form>
      <p className="muted" style={{ marginTop: '1rem' }}>
        Already have an account? <Link href={`/signin?next=${encodeURIComponent(next)}`}>Sign in</Link>
      </p>
    </div>
  );
}
