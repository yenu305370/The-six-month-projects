import { Suspense } from 'react';
import SignUpForm from '@/components/SignUpForm';
export const metadata = { title: 'Create an account', alternates: { canonical: '/signup' } };
export default function SignUp() { return <Suspense fallback={null}><SignUpForm /></Suspense>; }
