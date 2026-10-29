import Catalogue from '@/components/Catalogue';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Browse cars', description: 'Search and filter cars available to rent in Addis Ababa by neighbourhood, price, transmission, seats and dates.', alternates: { canonical: '/cars' } };
export default function CarsPage({ searchParams }) { return <Catalogue searchParams={searchParams} />; }
