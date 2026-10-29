'use client';
import { useParams } from 'next/navigation';
import OwnCar from '@/components/OwnCar';
import BookingActions from '@/components/BookingActions';
import { PageHeader, Table, StatusBadge, EmptyState } from '@/components/ui';
import { useDb } from '@/lib/hooks';
import { getBookings, getUsers } from '@/lib/db';
import { useSession } from '@/components/Providers';
import { formatETB, formatDate } from '@/lib/format';

function List({ car }) {
  const { user } = useSession();
  const { data } = useDb(() => ({ b: getBookings().filter((b) => b.carId === car.id), u: getUsers() }), [car.id]);
  const rows = [...(data?.b || [])].sort((a, b) => b.startDate.localeCompare(a.startDate));
  return (<><PageHeader title={`Requests: ${car.make} ${car.model}`} /><Table caption={`Bookings for ${car.make} ${car.model}`} rows={rows} columns={[{ label: 'Renter', render: (b) => data.u.find((u) => u.id === b.renterId)?.name || '—' }, { label: 'Dates', render: (b) => `${formatDate(b.startDate)} – ${formatDate(b.endDate)}` }, { label: 'You earn', render: (b) => formatETB(b.subtotal) }, { label: 'Status', render: (b) => <StatusBadge status={b.status} /> }, { label: 'Actions', render: (b) => <BookingActions booking={b} user={user} /> }]} empty={<EmptyState title="No requests for this car yet">When renters request it, you can approve or decline here.</EmptyState>} /></>);
}
export default function CarBookings() { const { id } = useParams(); return <OwnCar id={id}>{(car) => <List car={car} />}</OwnCar>; }
