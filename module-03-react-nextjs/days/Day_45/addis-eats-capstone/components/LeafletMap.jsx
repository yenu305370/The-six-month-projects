'use client';

import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';

const customIcon = L.icon({
  iconUrl: '[link removed]',
  iconRetinaUrl: '[link removed]',
  shadowUrl: '[link removed]',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

export default function LeafletMap({
  latitude = 9.0101,
  longitude = 38.7468,
  addressName = 'Mexico Courier Center',
}) {
  const position = [latitude, longitude];

  return (
    <MapContainer
      center={position}
      zoom={15}
      scrollWheelZoom={false}
      className="h-full w-full rounded-xl z-0"
    >
      <TileLayer
        attribution='&copy; <a href="[link removed]">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Marker position={position} icon={customIcon}>
        <Popup>
          <div className="text-xs font-bold font-sans">
            🚚 {addressName}
            <br />
            <span className="text-slate-500 font-normal">Mexico, Addis Ababa, Ethiopia</span>
          </div>
        </Popup>
      </Marker>
    </MapContainer>
  );
}