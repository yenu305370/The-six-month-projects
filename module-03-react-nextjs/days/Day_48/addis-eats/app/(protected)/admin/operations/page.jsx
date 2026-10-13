import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { listAllOrders } from '@/lib/db/orders';
import { dishes } from '@/lib/data';
import OperationsDashboard from './OperationsDashboard';

export const metadata = {
  title: 'Operations Console',
  description: 'Addis Eats staff operations dashboard using saved order and menu data.',
};

export default async function OperationsPage() {
  const session = await getSession();
  if (!session) redirect('/signin?next=/admin/operations');
  if (session.role !== 'staff') redirect('/orders');

  const [orders] = await Promise.all([listAllOrders()]);
  return <OperationsDashboard orders={orders} dishes={dishes} />;
}
