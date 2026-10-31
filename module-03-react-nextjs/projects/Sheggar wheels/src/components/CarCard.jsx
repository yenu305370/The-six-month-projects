import Link from 'next/link';
import CarImage from './CarImage';
import { formatETB } from '@/lib/format';
export default function CarCard({ car, rating, query = '' }) {
  return (
    <Link href={`/cars/${car.id}${query}`} className="card car-card">
      <div className="thumb"><CarImage src={car.photos?.[0]} alt={`${car.year} ${car.make} ${car.model}`} /></div>
      <div className="body">
        <h3 style={{ margin: 0 }}>{car.make} {car.model} <span className="muted" style={{ fontWeight: 500 }}>{car.year}</span></h3>
        <div className="muted small car-card-location">{car.neighbourhood}, {car.city}</div>
        {rating && <div className="car-card-rating" aria-label={`${rating.avg.toFixed(1)} out of 5 from ${rating.count} reviews`}><span aria-hidden="true">★</span><strong>{rating.avg.toFixed(1)}</strong><span>({rating.count} {rating.count === 1 ? 'review' : 'reviews'})</span></div>}
        <div className="tags"><span className="tag">{car.transmission}</span><span className="tag">{car.seats} seats</span></div>
        <div className="price">{formatETB(car.pricePerDay)} <span className="muted small" style={{ fontWeight: 500 }}>/ day</span></div>
      </div>
    </Link>
  );
}
