'use client';
import { useDb } from '@/lib/hooks';
import { getUsers, getCars, getBookings } from '@/lib/db';
import { PageHeader, Table, Loading } from '@/components/ui';
import { toCSV, downloadCSV } from '@/lib/csv';
import { formatETB } from '@/lib/format';
import { COMPLETED_RENTAL_STATUSES } from '@/lib/analytics';

export default function Reports() {
  const { ready, data } = useDb(() => ({ u: getUsers(), c: getCars(), b: getBookings() }), []);
  if (!ready) return <Loading />;
  const { u, c, b } = data;
  const paid = b.filter((booking) => COMPLETED_RENTAL_STATUSES.includes(booking.status));
  const summary = [{ id: 1, m: 'Completed-trip revenue (subtotals)', v: formatETB(paid.reduce((sum, booking) => sum + booking.subtotal, 0)) }, { id: 2, m: 'Mock platform commission (10% fee)', v: formatETB(paid.reduce((sum, booking) => sum + booking.fee, 0)) }, { id: 3, m: 'Funds currently held', v: formatETB(b.filter((booking) => booking.paymentStatus === 'held').reduce((sum, booking) => sum + booking.total, 0)) }, { id: 4, m: 'Refunded', v: formatETB(b.filter((booking) => booking.paymentStatus === 'refunded').reduce((sum, booking) => sum + booking.total, 0)) }];
  const name = (id) => u.find((x) => x.id === id)?.name || ''; const car = (id) => { const x = c.find((y) => y.id === id); return x ? `${x.make} ${x.model}` : ''; };
  const bk = () => downloadCSV('platform-bookings.csv', toCSV(b, [{ label: 'ID', key: 'id' }, { label: 'Car', value: (x) => car(x.carId) }, { label: 'Renter', value: (x) => name(x.renterId) }, { label: 'Owner', value: (x) => name(x.ownerId) }, { label: 'Start', key: 'startDate' }, { label: 'End', key: 'endDate' }, { label: 'Subtotal', key: 'subtotal' }, { label: 'Fee', key: 'fee' }, { label: 'Total', key: 'total' }, { label: 'Payment', key: 'paymentStatus' }, { label: 'Status', key: 'status' }]));
  const us = () => downloadCSV('platform-users.csv', toCSV(u, [{ label: 'ID', key: 'id' }, { label: 'Name', key: 'name' }, { label: 'Email', key: 'email' }, { label: 'Roles', value: (x) => x.roles.join('; ') }, { label: 'Status', key: 'status' }]));
  const ls = () => downloadCSV('platform-listings.csv', toCSV(c, [{ label: 'ID', key: 'id' }, { label: 'Car', value: (x) => `${x.make} ${x.model}` }, { label: 'Owner', value: (x) => name(x.ownerId) }, { label: 'Area', key: 'neighbourhood' }, { label: 'Price/day', key: 'pricePerDay' }, { label: 'Status', key: 'status' }]));
  return (<><PageHeader title="Reports" sub="Figures are calculated from the data saved in this browser." /><Table caption="Platform summary" rows={summary} columns={[{ label: 'Measure', key: 'm' }, { label: 'Amount', key: 'v' }]} /><h2 style={{ marginTop: '2rem' }}>Exports</h2><div className="row"><button className="btn" onClick={bk}>Bookings CSV</button><button className="btn" onClick={us}>Users CSV</button><button className="btn" onClick={ls}>Listings CSV</button></div></>);
}
