'use client';
import { useEffect, useRef } from 'react';
import 'leaflet/dist/leaflet.css';

/** Leaflet map, browser only. Tiles come from OpenStreetMap (external dependency). */
export default function MapView({ center, markers = [], zoom = 14, label }) {
  const el = useRef(null); const map = useRef(null); const layer = useRef(null); const L = useRef(null);
  useEffect(() => {
    let dead = false;
    import('leaflet').then((mod) => {
      if (dead || !el.current || map.current) return;
      L.current = mod.default || mod;
      map.current = L.current.map(el.current, { scrollWheelZoom: false }).setView(center, zoom);
      L.current.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap contributors' }).addTo(map.current);
      layer.current = L.current.layerGroup().addTo(map.current);
      draw();
    });
    return () => { dead = true; if (map.current) { map.current.remove(); map.current = null; } };
    // eslint-disable-next-line
  }, []);
  function draw() {
    if (!map.current || !layer.current) return;
    layer.current.clearLayers();
    markers.forEach((m) => {
      const icon = L.current.divIcon({ className: '', html: `<div style="background:${m.color || '#0F3029'};color:#fff;border:3px solid #F2B52B;border-radius:50% 50% 50% 0;transform:rotate(-45deg);width:30px;height:30px"></div>`, iconSize: [30, 30], iconAnchor: [15, 30] });
      L.current.marker([m.lat, m.lng], { icon, title: m.title }).addTo(layer.current);
    });
    if (markers[0]) map.current.panTo([markers[0].lat, markers[0].lng]);
  }
  useEffect(draw, [markers]);
  return <div ref={el} className="map" role="region" aria-label={label || 'Map'} />;
}
