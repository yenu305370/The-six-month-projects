'use client';

import dynamic from 'next/dynamic';
import 'leaflet/dist/leaflet.css';

const DeliveryMap = dynamic(() => import('./DeliveryMap'), {
  ssr: false,
  loading: () => <div className="h-72 animate-pulse rounded-2xl bg-orange-50" aria-label="Loading delivery map" />,
});

export default function MapPanel({ destination }) {
  return (
    <section className="rounded-3xl border border-orange-100 bg-white p-5 shadow-sm" aria-labelledby="delivery-map-heading">
      <div className="mb-4">
        <h2 id="delivery-map-heading" className="text-lg font-extrabold text-slate-900">Delivery map</h2>
        <p className="mt-1 text-sm text-slate-600">Approximate route from the restaurant to the {destination.label} delivery area.</p>
      </div>
      <div className="h-72 overflow-hidden rounded-2xl" role="region" aria-label="Map showing the restaurant and approximate delivery area">
        <DeliveryMap destination={destination} />
      </div>
      <p className="mt-3 text-xs text-slate-500">Map markers show neighborhood-level locations, not live courier GPS.</p>
    </section>
  );
}
