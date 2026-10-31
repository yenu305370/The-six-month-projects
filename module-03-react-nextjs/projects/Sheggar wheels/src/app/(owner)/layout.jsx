import RoleGate from '@/components/RoleGate';
import SubNav from '@/components/SubNav';
export const metadata = { title: 'Owner tools', robots: { index: false, follow: false } };
export default function OwnerLayout({ children }) {
  return (<RoleGate role="owner"><SubNav label="Owner" items={[{ href: '/owner', label: 'Overview' }, { href: '/owner/cars', label: 'My cars' }, { href: '/owner/cars/new', label: 'List a car' }, { href: '/owner/earnings', label: 'Earnings' }, { href: '/owner/reviews', label: 'Reviews' }, { href: '/owner/disputes', label: 'Disputes' }]} /><div className="container page">{children}</div></RoleGate>);
}
