'use client';
import { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useSession } from './Providers';
import { hasRole } from '@/lib/auth';
import { Loading, EmptyState } from './ui';

/** Hides protected UI. Actions in lib/actions.js repeat every check. */
export default function RoleGate({ role, children }) {
  const { ready, user } = useSession(); const router = useRouter(); const path = usePathname();
  useEffect(() => { if (ready && !user) router.replace(`/signin?next=${encodeURIComponent(path + window.location.search)}`); }, [ready, user, path, router]);
  if (!ready || !user) return <div className="container page"><Loading /><p className="muted">Checking your session…</p></div>;
  if (user.status === 'suspended') return <div className="container page"><EmptyState title="Access blocked">Your account is suspended, so actions are disabled. Sign out and use another account.</EmptyState></div>;
  if (!hasRole(user, role)) return <div className="container page"><EmptyState title="This area is not for your account" action={<Link className="btn" href="/">Back to home</Link>}>{`You are signed in as ${user.name}, who does not have the ${role} role.`}</EmptyState></div>;
  return children;
}
