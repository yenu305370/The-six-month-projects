import Image from 'next/image';
import Link from 'next/link';

export const metadata = { title: 'About Sheggar Wheels', alternates: { canonical: '/about' } };

export default function About() {
  return (
    <div className="container page">
      <div className="section-heading">
        <p className="eyebrow">About us</p>
        <h1>Better drives, shared locally.</h1>
        <p className="muted">Sheggar Wheels connects drivers in Addis Ababa with local car owners, making it easier to find a ride or share a car when it is available.</p>
      </div>

      <section className="history-section">
        <div className="history-content card stack">
          <p className="eyebrow">Our history</p>
          <h2>Built for the way Addis Ababa moves</h2>
          <p className="muted">
            Sheggar Wheels began with a simple local observation: many drivers need a car for only a short journey, while car owners often have vehicles available between their own trips. We created a marketplace where those two needs can meet clearly and conveniently.
          </p>
          <p className="muted">
            Starting with Addis Ababa neighbourhoods, our story is about helping people find useful vehicles nearby, compare transparent ETB prices, and arrange rentals directly with the owner. The service is designed around practical city travel—from airport journeys and family visits to daily errands and trips outside the city.
          </p>
        </div>
        <div className="history-image">
          <Image
            src="/cars/car-01.jpg"
            alt="Car available through Sheggar Wheels"
            fill
            sizes="(max-width: 860px) 100vw, 45vw"
          />
        </div>
      </section>

      <section className="stack" style={{ marginBottom: '2rem' }}>
        <div className="section-heading section-heading-centered">
          <p className="eyebrow">What guides us</p>
          <h2>Local, clear and people-first</h2>
        </div>
        <div className="steps-grid">
          <article className="card">
            <h3>Local connections</h3>
            <p className="muted">We bring renters and owners together across Addis Ababa so each trip can be convenient, relevant and community-focused.</p>
          </article>
          <article className="card">
            <h3>Clear information</h3>
            <p className="muted">Listing details, daily prices, dates, vehicle features and owner contact decisions are presented so both sides can make informed choices.</p>
          </article>
          <article className="card">
            <h3>Owner control</h3>
            <p className="muted">Owners decide when their car is available and which booking requests to accept, while reviewing every listing before it appears publicly.</p>
          </article>
        </div>
      </section>

      <section className="owner-callout">
        <div className="card" style={{ background: 'transparent', border: 0 }}>
          <p className="eyebrow owner-kicker">Our purpose</p>
          <h2>Make every shared journey easier.</h2>
          <p>Whether you need a car for a few days or want your vehicle to earn while it is available, Sheggar Wheels provides one simple place to browse, communicate and manage the rental process.</p>
          <div className="row" style={{ flexWrap: 'wrap' }}>
            <Link className="btn btn-primary" href="/cars">Explore cars</Link>
            <Link className="btn btn-ghost" href="/signup?next=%2Fowner%2Fcars%2Fnew">List your car</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
