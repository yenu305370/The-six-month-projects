import Link from 'next/link';

export const metadata = { title: 'Contact', alternates: { canonical: '/contact' } };

export default function Contact() {
  return (
    <div className="container page">
      <div className="section-heading">
        <p className="eyebrow">Get in touch</p>
        <h1>Contact Sheggar Wheels</h1>
        <p className="muted">A support inbox or contact form is not available yet. For now, you can explore the service or create an account to get started.</p>
      </div>
      <div className="contact-grid">
        <a className="card contact-card" href="tel:+251911000000">
          <span className="eyebrow">📞 Phone</span>
          <strong>+251 911 000 000</strong>
          <span className="muted">Call our support team</span>
        </a>
        <a className="card contact-card" href="https://wa.me/251911000000" target="_blank" rel="noreferrer">
          <span className="eyebrow">💬 WhatsApp</span>
          <strong>Chat with us</strong>
          <span className="muted">Get a quick response</span>
        </a>
        <a className="card contact-card" href="https://facebook.com/sheggarwheels" target="_blank" rel="noreferrer">
          <span className="eyebrow">📘 Facebook</span>
          <strong>Sheggar Wheels</strong>
          <span className="muted">Follow our updates</span>
        </a>
        <a className="card contact-card" href="https://x.com/sheggarwheels" target="_blank" rel="noreferrer">
          <span className="eyebrow">🐦 Twitter / X</span>
          <strong>@sheggarwheels</strong>
          <span className="muted">See the latest news</span>
        </a>
      </div>
      <div className="row">
        <Link className="btn btn-primary" href="/signup">Create account</Link>
        <Link className="btn btn-ghost" href="/cars">Browse cars</Link>
      </div>
    </div>
  );
}
