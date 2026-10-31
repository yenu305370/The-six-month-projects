'use client';
import { useDb } from '@/lib/hooks';
import { getBookings, getCars } from '@/lib/db';
import { useSession } from '@/components/Providers';
import { MonthlyChart } from '@/components/ChartsLazy';
import { PageHeader, Table, Loading, EmptyState } from '@/components/ui';
import { monthlySeries, utilization, COMPLETED_RENTAL_STATUSES } from '@/lib/analytics';
import { toCSV, downloadCSV } from '@/lib/csv';
import { formatETB, monthLabel } from '@/lib/format';

export default function Earnings() {
  const { user } = useSession();
  const { ready, data } = useDb(() => ({ cars: getCars().filter((c) => c.ownerId === user?.id), b: getBookings().filter((b) => b.ownerId === user?.id) }), [user?.id]);
  if (!ready) return <Loading />;
  const completedRentals = data.b.filter((b) => COMPLETED_RENTAL_STATUSES.includes(b.status)); const series = monthlySeries(data.b, (b) => b.subtotal, (b) => COMPLETED_RENTAL_STATUSES.includes(b.status));
  const perCar = data.cars.map((c) => { const bs = completedRentals.filter((b) => b.carId === c.id); return { id: c.id, car: `${c.make} ${c.model}`, trips: bs.length, days: bs.reduce((s, b) => s + b.days, 0), earnings: bs.reduce((s, b) => s + b.subtotal, 0), util: utilization(c.id, data.b) }; });
  const exp = () => downloadCSV('my-earnings.csv', toCSV(perCar, [{ label: 'Car', key: 'car' }, { label: 'Completed trips', key: 'trips' }, { label: 'Days rented', key: 'days' }, { label: 'Earnings (ETB)', key: 'earnings' }, { label: 'Utilization % (30d)', key: 'util' }]));
  return (
    <>
      <PageHeader title="Earnings" sub="Based on completed trips, before the platform service fee." actions={<button className="btn btn-ghost" onClick={exp} disabled={!perCar.length}>Export CSV</button>} />
      <div className="card"><MonthlyChart data={series} unit="ETB " label="Earnings" /></div>
      <h2 style={{ marginTop: '2rem' }}>Earnings by month</h2>
      <Table caption="Earnings by month" rows={series.map((s) => ({ id: s.month, ...s }))} columns={[{ label: 'Month', render: (r) => monthLabel(r.month) }, { label: 'Earnings', render: (r) => formatETB(r.value) }]} />
      <h2 style={{ marginTop: '2rem' }}>Per car</h2>
      <Table caption="Earnings per car" rows={perCar} columns={[{ label: 'Car', key: 'car' }, { label: 'Trips', key: 'trips' }, { label: 'Days', key: 'days' }, { label: 'Earnings', render: (r) => formatETB(r.earnings) }, { label: 'Utilization (30 days)', render: (r) => `${r.util}%` }]} empty={<EmptyState title="No cars yet">Add a listing to see rental activity.</EmptyState>} />
    </>
  );
}
