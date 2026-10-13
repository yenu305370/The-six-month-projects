import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import ToastProvider from '@/components/ui/ToastProvider';

export const metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default async function ProtectedLayout({ children }) {
  const session = await getSession();
  if (!session) redirect('/signin');

  return <ToastProvider>{children}</ToastProvider>;
}
