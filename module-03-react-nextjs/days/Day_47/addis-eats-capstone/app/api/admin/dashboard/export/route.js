import { getSession } from '@/lib/auth';
import { listAllOrders } from '@/lib/db/orders';
import { toCsv } from '@/lib/csv';

export async function GET() {
  const session = await getSession();
  if (!session) return Response.json({ error: 'Sign in required.' }, { status: 401 });
  if (session.role !== 'staff') return Response.json({ error: 'Staff access required.' }, { status: 403 });

  const orders = await listAllOrders();
  const columns = ['Order ID', 'Customer', 'Neighborhood', 'Created at', 'Status', 'Items', 'Total ETB'];
  const rows = orders.map((order) => [
    order.id,
    order.customerName,
    order.neighborhood,
    order.createdAt,
    order.status,
    (order.items || []).map((item) => `${item.name} x ${item.quantity}`).join('; '),
    Number(order.total) || 0,
  ]);
  const csv = toCsv([columns, ...rows]);

  return new Response(`\uFEFF${csv}`, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="addis-eats-orders.csv"',
      'Cache-Control': 'private, no-store',
    },
  });
}
