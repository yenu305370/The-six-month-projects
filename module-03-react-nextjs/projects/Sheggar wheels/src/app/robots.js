const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
// Crawler guidance only; this is not access control.
export default function robots() {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: ['/dashboard', '/bookings', '/checkout', '/owner', '/admin', '/signin', '/signup', '/safety-tests'] },
    ],
    sitemap: `${SITE}/sitemap.xml`,
    host: SITE,
  };
}
