import { buildSeed } from '@/lib/seed';
const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
export default function sitemap() {
  const cars = buildSeed().cars.filter((car) => car.status === 'approved');
  const now = new Date();
  const publicPages = [
    { url: `${SITE}/`, priority: 1, changeFrequency: 'daily' },
    { url: `${SITE}/cars`, priority: 0.9, changeFrequency: 'daily' },
    { url: `${SITE}/about`, priority: 0.7, changeFrequency: 'monthly' },
    { url: `${SITE}/blog`, priority: 0.7, changeFrequency: 'weekly' },
    { url: `${SITE}/contact`, priority: 0.6, changeFrequency: 'monthly' },
  ];
  return publicPages.map((page) => ({ ...page, lastModified: now })).concat(
    cars.map((car) => ({ url: `${SITE}/cars/${car.id}`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 }))
  );
}
