import { Inter } from 'next/font/google';
import Navbar from '@/components/Navbar';
import ToastProvider from '@/components/ToastProvider';
import { getSession } from '@/lib/auth';
import { siteUrl } from '@/lib/site';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Addis Eats | Authentic Ethiopian Food Delivery',
    template: '%s | Addis Eats',
  },
  description:
    'Order authentic Ethiopian food online with real-time status updates and fast delivery.',
  openGraph: {
    title: 'Addis Eats',
    description: 'Authentic Ethiopian food delivered to your doorstep.',
    url: '/',
    siteName: 'Addis Eats',
    images: [{ url: '/images/premium-habesha-plate.jpg', alt: 'Premium Ethiopian feast served on injera' }],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Addis Eats',
    description: 'Authentic Ethiopian food delivered to your doorstep.',
    images: ['/images/premium-habesha-plate.jpg'],
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#f8fafc',
};

export default async function RootLayout({ children }) {
  const session = await getSession();

  return (
    <html lang="en" className={inter.variable}>
      <body className="flex min-h-screen flex-col bg-slate-50 font-sans text-slate-900 antialiased">
        <ToastProvider>
          <Navbar session={session} />
          <main className="flex-1">{children}</main>
        </ToastProvider>
      </body>
    </html>
  );
}