'use client';
import { useDb } from '@/lib/hooks';
import { getAnnouncements, getHealth, resetSeedData } from '@/lib/db';
import { useToast } from './Providers';

export function Announcements() {
  const { data } = useDb(() => getAnnouncements().filter((a) => a.active && a.id !== 'ann_1'), []);
  if (!data?.length) return null;
  return <div className="announce" role="region" aria-label="Announcements"><div className="container">{data.map((a) => <div key={a.id}><strong>{a.title}.</strong> {a.message}</div>)}</div></div>;
}
export function StorageHealth() {
  const { data } = useDb(() => getHealth(), []); const toast = useToast();
  if (!data?.length) return null;
  return (
    <div className="container" style={{ marginTop: '1rem' }}>
      <div className="alert alert-error" role="alert">
        Some saved data could not be read ({data.join(', ')}). The app is using safe defaults for those parts.{' '}
        <button className="btn btn-sm btn-danger" onClick={() => { resetSeedData(); toast('Sample data reset.'); }}>Reset sample data</button>
      </div>
    </div>
  );
}
export function FooterTools() {
  const toast = useToast();
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <strong>Sheggar Wheels</strong>
          <p>Local car sharing for easier journeys across Addis Ababa.</p>
        </div>
        <nav className="footer-links" aria-label="Footer navigation">
          <strong>Explore</strong>
          <a href="/cars">Browse cars</a>
          <a href="/about">About us</a>
          <a href="/blog">Blog</a>
          <a href="/contact">Contact</a>
        </nav>
        <nav className="footer-links" aria-label="Owner navigation">
          <strong>For owners</strong>
          <a href="/signup?next=%2Fowner%2Fcars%2Fnew">List your car</a>
          <a href="/owner">Owner dashboard</a>
          <a href="/safety-tests">Safety tests</a>
        </nav>
        <nav className="footer-links footer-social" aria-label="Social media">
          <strong>Connect</strong>
          <a href="tel:+251911000000">📞 +251 911 000 000</a>
          <a href="https://wa.me/251911000000" target="_blank" rel="noreferrer">💬 WhatsApp</a>
          <a href="https://facebook.com/sheggarwheels" target="_blank" rel="noreferrer">📘 Facebook</a>
          <a href="https://x.com/sheggarwheels" target="_blank" rel="noreferrer">🐦 X / Twitter</a>
        </nav>
      </div>
      <div className="container footer-bottom">
        <p>© {new Date().getFullYear()} Sheggar Wheels. Booking and payment actions are examples only.</p>
        <button className="btn btn-sm btn-ghost" onClick={() => { if (confirm('Reset all sample data and sign out? This cannot be undone.')) { resetSeedData(); toast('Sample data reset.'); } }}>Reset sample data</button>
      </div>
    </footer>
  );
}
