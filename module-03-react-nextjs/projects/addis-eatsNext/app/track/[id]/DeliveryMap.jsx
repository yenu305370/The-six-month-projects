'use client';

import { CircleMarker, MapContainer, Polyline, TileLayer, Tooltip } from 'react-leaflet';

export default function DeliveryMap({ destination }) {
  const restaurant = [9.0222, 38.7468];
  const customer = [destination.latitude, destination.longitude];
  const center = [(restaurant[0] + customer[0]) / 2, (restaurant[1] + customer[1]) / 2];

  return (
    <MapContainer center={center} zoom={12} scrollWheelZoom={false} className="h-full min-h-72 w-full rounded-2xl">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Polyline positions={[restaurant, customer]} pathOptions={{ color: '#ea580c', weight: 5, opacity: 0.8 }} />
      <CircleMarker center={restaurant} radius={9} pathOptions={{ color: '#fff', weight: 3, fillColor: '#c2410c', fillOpacity: 1 }}>
        <Tooltip permanent>Restaurant</Tooltip>
      </CircleMarker>
      <CircleMarker center={customer} radius={9} pathOptions={{ color: '#fff', weight: 3, fillColor: '#15803d', fillOpacity: 1 }}>
        <Tooltip permanent>Delivery area</Tooltip>
      </CircleMarker>
    </MapContainer>
  );
}

