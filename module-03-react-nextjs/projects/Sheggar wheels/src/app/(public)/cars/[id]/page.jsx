import CarDetail from '@/components/CarDetail';
import { getCachedSeed } from '@/lib/cached-seed';
const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
const seedCar = async (id) => (await getCachedSeed()).cars.find((car) => car.id === id && car.status === 'approved');

export const dynamic = 'force-dynamic';
export const dynamicParams = true;
export async function generateMetadata({ params }) {
  const car = await seedCar(params.id);
  if (!car) return { title: 'Car details', alternates: { canonical: `/cars/${params.id}` } };
  const title = `${car.year} ${car.make} ${car.model} for rent in ${car.neighbourhood}`;
  return { title, description: car.description, alternates: { canonical: `/cars/${car.id}` }, openGraph: { title, description: car.description, images: [car.photos[0]], type: 'website' } };
}
export default async function CarPage({ params, searchParams }) {
  const car = await seedCar(params.id);
  const product = car && { '@context': 'https://schema.org', '@type': 'Product', name: `${car.year} ${car.make} ${car.model}`, description: car.description, image: car.photos[0], offers: { '@type': 'Offer', priceCurrency: 'ETB', price: car.pricePerDay, availability: 'https://schema.org/InStock' } };
  return <>{product && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(product) }} />}<CarDetail id={params.id} initialFrom={searchParams?.from || ''} initialTo={searchParams?.to || ''} /></>;
}
