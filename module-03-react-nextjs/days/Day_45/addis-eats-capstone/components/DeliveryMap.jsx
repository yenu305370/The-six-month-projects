'use client';

import dynamic from 'next/dynamic';

// Dynamically import Leaflet Map to avoid SSR 'window is not defined' errors
const LeafletMap = dynamic(() => import('./LeafletMap'), {
  ssr: false,
  loading: () => (
    <div className="h-64 bg-slate-100 rounded-xl flex items-center justify-center animate-pulse">
      <p className="text-xs font-bold text-slate-400">Loading Interactive Map...</p>
    </div>
  ),
});

export default function DeliveryMap({
  latitude = 9.0101,       // Mexico Square, Addis Ababa Latitude
  longitude = 38.7468,     // Mexico Square, Addis Ababa Longitude
  addressName = 'Mexico Courier Center, Addis Ababa',
}) {
  return (
    <div className="border border-slate-200/80 rounded-2xl p-5 bg-white shadow-sm">
      <div className="flex justify-between items-center mb-3">
        <div>
          <h3 className="font-bold text-slate-900 text-sm">Live Dispatch Tracker</h3>
          <p className="text-[11px] text-slate-500">Real-time GPS coordinates via Leaflet / OpenStreetMap</p>
        </div>
        <span className="px-2.5 py-1 bg-amber-100 text-amber-800 text-[10px] font-extrabold rounded-full">
          Live GPS
        </span>
      </div>

      <div className="h-64 w-full rounded-xl overflow-hidden border border-slate-200">
        <LeafletMap latitude={latitude} longitude={longitude} addressName={addressName} />
      </div>

      <div className="flex justify-between items-center mt-3 text-[11px] text-slate-500 font-medium">
        <span>Lat: {latitude.toFixed(6)}</span>
        <span>Long: {longitude.toFixed(6)}</span>
      </div>
    </div>
  );
}