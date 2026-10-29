import Image from 'next/image';
import Link from 'next/link';

export const metadata = { title: 'Blog', alternates: { canonical: '/blog' } };

export default function Blog() {
  return (
    <div className="container page">
      <div className="section-heading">
        <p className="eyebrow">The Sheggar Wheels blog</p>
        <h1>Stories and updates</h1>
        <p className="muted">Guides and news about car sharing in Addis Ababa will be published here.</p>
      </div>
      <article className="blog-feature card">
        <div className="blog-feature-image">
          <Image
            src="/cars/car-21.jpg"
            alt="Black luxury car driving on a city road"
            fill
            sizes="(max-width: 860px) 100vw, 48vw"
            priority
          />
        </div>
        <div className="blog-feature-content stack">
          <p className="eyebrow">Featured drive</p>
          <h2>Experience luxury on Addis Ababa roads</h2>
          <p className="muted">
            A premium car turns an ordinary journey into a comfortable, memorable experience. From business meetings and airport transfers to special evenings in the city, luxury rentals offer a refined interior, smooth performance and a commanding presence on every road.
          </p>
          <p className="muted">
            Browse premium listings, compare daily prices, and choose a vehicle that matches your occasion with Sheggar Wheels.
          </p>
          <Link className="btn btn-primary" href="/cars">Explore luxury cars</Link>
        </div>
      </article>
    </div>
  );
}
