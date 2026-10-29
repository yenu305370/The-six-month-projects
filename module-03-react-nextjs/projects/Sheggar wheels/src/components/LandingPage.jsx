'use client';
import Link from 'next/link';
import CarCard from './CarCard';
import { Loading, EmptyState } from './ui';
import { useDb } from '@/lib/hooks';
import { getCars, getUsers, getReviews, isPubliclyVisible, ratingFor } from '@/lib/db';
import { NEIGHBOURHOODS } from '@/lib/seed';
import { todayISO } from '@/lib/format';
import { ArrowRight, CalendarDays, MapPin, ShieldCheck } from 'lucide-react';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from './ui/card';

const STEPS = [
  {
    number: '01',
    title: 'Find your fit',
    description: 'Browse well-kept local cars by neighbourhood, price, seats and dates.',
    Icon: MapPin,
  },
  {
    number: '02',
    title: 'Book with clarity',
    description: 'See the full price up front and send a request directly to the owner.',
    Icon: CalendarDays,
  },
  {
    number: '03',
    title: 'Drive with confidence',
    description: 'Agree on a convenient handover and enjoy the freedom of the road.',
    Icon: ShieldCheck,
  },
];

export default function LandingPage() {
  const { ready, data } = useDb(() => { const users = getUsers(); const reviews = getReviews(); return { cars: getCars().filter((c) => isPubliclyVisible(c, users)).slice(0, 3), reviews }; }, []);
  return (
    <>
      <section className="hero">
        <div className="hero-media hero-media-background">
          <iframe
            src="https://assets.pinterest.com/ext/embed.html?id=986710599610864573"
            title="Toyota Land Cruiser 300 video on Pinterest"
            loading="eager"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            referrerPolicy="strict-origin-when-cross-origin"
            scrolling="no"
          />
        </div>
        <div className="container">
          <div className="hero-copy">
            <Badge variant="outline" className="hero-kicker">Sheggar Wheels · Addis Ababa</Badge>
            <h1>Better drives. More value from every car.</h1>
            <p>We connect Addis drivers with local car owners. Find your next ride with clear ETB pricing, or list your car and choose the requests that fit your plans.</p>
            <form className="search-card" action="/cars" method="get" aria-label="Search cars">
              <div className="field"><label htmlFor="h-n">Neighbourhood</label><select id="h-n" name="neighbourhood" className="select"><option value="">Anywhere</option>{Object.keys(NEIGHBOURHOODS).map((x) => <option key={x}>{x}</option>)}</select></div>
              <div className="field"><label htmlFor="h-f">Pick-up</label><input id="h-f" name="from" type="date" className="input" min={todayISO()} /></div>
              <div className="field"><label htmlFor="h-t">Return</label><input id="h-t" name="to" type="date" className="input" min={todayISO()} /></div>
              <div className="field search-action"><Button type="submit" size="lg" className="search-submit">Find a car <ArrowRight aria-hidden="true" /></Button></div>
            </form>
            <div className="hero-promo-link">
              <span className="promo-wheel" aria-hidden="true">
                <svg viewBox="0 0 56 56" focusable="false">
                  <circle className="promo-wheel-rim" cx="28" cy="28" r="23" />
                  <g className="promo-wheel-spokes">
                    <path d="M28 8v40M8 28h40M13.9 13.9l28.2 28.2m0-28.2L13.9 42.1" />
                  </g>
                  <circle className="promo-wheel-hub" cx="28" cy="28" r="5" />
                </svg>
              </span>
              <Button asChild size="lg" className="hero-cta"><Link href="/cars">Explore the cars <ArrowRight aria-hidden="true" /></Link></Button>
            </div>
          </div>
        </div>
      </section>
      <section className="container page">
        <div className="row between section-heading"><div><p className="eyebrow">Local favourites</p><h2>Choose your next ride</h2></div><Button asChild variant="outline" className="section-link"><Link href="/cars">Browse all cars <ArrowRight aria-hidden="true" /></Link></Button></div>
        {!ready ? <Loading /> : data.cars.length === 0 ? <EmptyState title="No cars are listed yet">Owners can add a listing once they sign in.</EmptyState> :
          <div className="grid-cards">{data.cars.map((c) => <CarCard key={c.id} car={c} rating={ratingFor(c.id, data.reviews)} />)}</div>}
      </section>
      <section className="container page home-lower">
        <div className="section-heading section-heading-centered"><p className="eyebrow">Simple from start to finish</p><h2>Good cars. Good neighbours. Easy trips.</h2><p className="muted">Everything you need for a smooth local rental, all in one place.</p></div>
        <div className="steps-grid">
          {STEPS.map(({ number, title, description, Icon }) => (
            <Card className="step-card" key={number}>
              <CardHeader>
                <div className="step-card-top"><span className="step-icon"><Icon aria-hidden="true" /></span><Badge variant="secondary">Step {number}</Badge></div>
                <CardTitle>{title}</CardTitle>
              </CardHeader>
              <CardContent className="step-description">{description}</CardContent>
            </Card>
          ))}
        </div>
        <Card className="owner-callout">
          <CardHeader>
            <Badge variant="outline" className="owner-kicker">For local owners</Badge>
            <CardTitle>Let your car earn between your own trips.</CardTitle>
            <p>Create a listing, set the days you are free, and choose which requests to accept.</p>
          </CardHeader>
          <CardFooter><Button asChild size="lg" className="owner-cta"><Link href="/signup?next=%2Fowner%2Fcars%2Fnew">List your car <ArrowRight aria-hidden="true" /></Link></Button></CardFooter>
        </Card>
      </section>
    </>
  );
}
