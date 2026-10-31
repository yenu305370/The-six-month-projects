import localFont from 'next/font/local';
import './globals.css';
import Providers from '@/components/Providers';
import SiteHeader from '@/components/SiteHeader';
import QueryProvider from '@/components/QueryProvider';
import { Announcements, StorageHealth, FooterTools } from '@/components/Banners';
import SeedDataProvider from '@/components/SeedDataProvider';
import { getCachedSeed } from '@/lib/cached-seed';
const body = localFont({
  src: './fonts/PublicSans.woff2',
  variable: '--f-body',
  weight: '100 900',
  display: 'swap',
  preload: true,
  fallback: ['Arial', 'sans-serif'],
  adjustFontFallback: 'Arial',
});
const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const metadata = {
  metadataBase: new URL(SITE),
  title: { default: 'Sheggar Wheels — rent a car from a neighbour in Addis Ababa', template: '%s | Sheggar Wheels' },
  description: 'A peer-to-peer car rental service for Addis Ababa: browse cars, request a booking, and manage listings.',
  keywords: ['car rental Addis Ababa', 'rent a car Ethiopia', 'car sharing Addis Ababa', 'peer-to-peer car rental', 'Sheggar Wheels'],
  authors: [{ name: 'Sheggar Wheels' }],
  creator: 'Sheggar Wheels',
  publisher: 'Sheggar Wheels',
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 } },
  openGraph: { title: 'Sheggar Wheels', description: 'Peer-to-peer car rental for Addis Ababa.', type: 'website', siteName: 'Sheggar Wheels', images: [{ url: '/opengraph-image.jpg', width: 1200, height: 630, alt: 'Discover cars from local owners across Addis Ababa with Sheggar Wheels.' }] },
  twitter: { card: 'summary_large_image', title: 'Sheggar Wheels', description: 'Discover cars from local owners across Addis Ababa.', images: ['/opengraph-image.jpg'] },
};
export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#0a1628' };

export default async function RootLayout({ children }) {
  const initialData = await getCachedSeed();

  return (
    <html lang="en" className={body.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "try{const t=localStorage.getItem('sheggar-theme');const d=t?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches;if(d){document.documentElement.classList.add('dark');document.documentElement.style.colorScheme='dark'}}catch(e){}" }} />
      </head>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', '@type': 'Organization', name: 'Sheggar Wheels', url: SITE, description: 'Peer-to-peer car rental in Addis Ababa, Ethiopia.', logo: `${SITE}/opengraph-image.jpg`, areaServed: { '@type': 'City', name: 'Addis Ababa' } }) }}
        />
        <a className="skip" href="#main">Skip to content</a>
        <SeedDataProvider initialData={initialData}>
          <QueryProvider>
            <Providers>
              <SiteHeader /><Announcements /><StorageHealth />
              <main id="main">{children}</main>
              <FooterTools />
            </Providers>
          </QueryProvider>
        </SeedDataProvider>
      </body>
    </html>
  );
}
