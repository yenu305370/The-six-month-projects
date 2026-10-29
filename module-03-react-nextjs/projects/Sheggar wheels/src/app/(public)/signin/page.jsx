import { Suspense } from 'react';
import SignInForm from '@/components/SignInForm';
export const metadata = { title: 'Sign in', alternates: { canonical: '/signin' } };
export default function SignIn() { return <Suspense fallback={null}><SignInForm /></Suspense>; }
