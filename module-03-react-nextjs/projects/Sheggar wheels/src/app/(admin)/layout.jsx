import RoleGate from '@/components/RoleGate';
import SubNav from '@/components/SubNav';
export const metadata = { title: 'Admin', robots: { index: false, follow: false } };
export default function AdminLayout({ children }) {
  return (<RoleGate role="admin"><SubNav label="Admin" items={[{ href: '/admin', label: 'Overview' }, { href: '/admin/listings', label: 'Listings' }, { href: '/admin/users', label: 'Users' }, { href: '/admin/bookings', label: 'Bookings' }, { href: '/admin/disputes', label: 'Disputes' }, { href: '/admin/reports', label: 'Reports' }, { href: '/admin/announcements', label: 'Announcements' }]} /><div className="container page">{children}</div></RoleGate>);
}
