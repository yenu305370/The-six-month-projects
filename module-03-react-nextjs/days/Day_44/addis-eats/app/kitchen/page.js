import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';

export default async function KitchenPage() {
  const session = await getSession();

  // Line 7: Fixed using optional chaining
  if (session?.role !== 'staff') {
    redirect('/menu');
  }

  return (
    <section>
      <h1>Kitchen Dashboard</h1>
      <p>Welcome to the staff kitchen portal.</p>
    </section>
  );
}