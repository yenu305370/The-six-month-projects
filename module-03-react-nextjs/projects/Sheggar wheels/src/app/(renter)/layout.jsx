import SubNav from '@/components/SubNav';
export const metadata = { title: 'My trips', robots: { index: false, follow: false } };
export default function RenterLayout({ children }) {
  return (<><SubNav label="Renter" items={[{ href: '/dashboard', label: 'Overview' }, { href: '/bookings', label: 'Booking history' }, { href: '/cars', label: 'Find a car' }]} /><div className="container page">{children}</div></>);
}
