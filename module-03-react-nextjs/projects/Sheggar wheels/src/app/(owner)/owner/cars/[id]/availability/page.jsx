'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import OwnCar from '@/components/OwnCar';
import Calendar from '@/components/Calendar';
import { PageHeader } from '@/components/ui';
import { useToast } from '@/components/Providers';
import { useDb } from '@/lib/hooks';
import { getBookings } from '@/lib/db';
import { setUnavailableDates } from '@/lib/actions';
import { ACTIVE, enumerateDates } from '@/lib/booking';

function Editor({ car }) {
  const toast = useToast(); const [dates, setDates] = useState(car.unavailableDates || []);
  const { data: bookings } = useDb(() => getBookings().filter((b) => b.carId === car.id && ACTIVE.includes(b.status)), [car.id]);
  useEffect(() => setDates(car.unavailableDates || []), [car.unavailableDates]);
  const booked = (bookings || []).flatMap((b) => enumerateDates(b.startDate, b.endDate));
  const toggle = (d) => setDates((x) => (x.includes(d) ? x.filter((y) => y !== d) : [...x, d]));
  const save = () => { const r = setUnavailableDates(car.id, dates); toast(r.ok ? 'Availability saved.' : r.error, r.ok ? 'ok' : 'error'); };
  return (<><PageHeader title={`Availability: ${car.make} ${car.model}`} sub="Select days you do not want to rent out. Booked days cannot be changed here." actions={<button className="btn btn-primary" onClick={save}>Save availability</button>} /><div className="card"><Calendar months={3} blocked={dates} booked={booked} onToggle={toggle} /></div></>);
}
export default function Availability() { const { id } = useParams(); return <OwnCar id={id}>{(car) => <Editor car={car} />}</OwnCar>; }
