'use client';

import { useEffect, useRef, useState } from 'react';
import CarImage from './CarImage';

function Chevron({ direction }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d={direction === 'left' ? 'm15 18-6-6 6-6' : 'm9 18 6-6-6-6'} /></svg>;
}

export default function CarGallery({ photos = [], sidePhotos = [], interiorPhotos = [], title }) {
  const views = [
    { id: 'exterior', label: 'Exterior', photos },
    { id: 'side', label: 'Side view', photos: sidePhotos },
    { id: 'interior', label: 'Interior', photos: interiorPhotos },
  ].filter((view) => view.photos.length > 0);
  const [viewId, setViewId] = useState('exterior');
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [playing, setPlaying] = useState(false);
  const galleryRef = useRef(null);
  const currentView = views.find((view) => view.id === viewId) || views[0];
  const viewPhotos = currentView?.photos || [];
  const total = viewPhotos.length;

  useEffect(() => {
    if (!playing || total < 2) return undefined;
    const timer = window.setInterval(() => setActive((index) => (index + 1) % total), 4200);
    return () => window.clearInterval(timer);
  }, [playing, total]);

  const showPhoto = (index) => setActive((index + total) % total);
  const changeView = (nextView) => { setViewId(nextView); setActive(0); setZoom(1); setPlaying(false); };

  return (
    <section className="car-gallery" aria-label={`${title} photo viewer`} ref={galleryRef}>
      {views.length > 1 && <div className="gallery-modes" role="tablist" aria-label="Car photo views">
        {views.map((view) => <button key={view.id} id={`gallery-tab-${view.id}`} type="button" role="tab" aria-selected={view.id === currentView.id} aria-controls="car-gallery-panel" onClick={() => changeView(view.id)}>
          {view.id === 'interior' ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 16.5 5.7 10a2 2 0 0 1 1.9-1.5h8.8a2 2 0 0 1 1.9 1.5l1.7 6.5M4 16.5h16M6 16.5v2m12-2v2M7 12h10" /></svg> : view.id === 'side' ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 15 1.5-4.5A2 2 0 0 1 6.4 9h9.8a2 2 0 0 1 1.8 1.1L20 14v3H4a1 1 0 0 1-1-1v-1Zm3 2v1m12-1v1M7 9l1.5-3h6L17 9" /><circle cx="7" cy="16" r="1.5" /><circle cx="17" cy="16" r="1.5" /></svg> : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 15 5 9a2 2 0 0 1 2-1.5h8A2 2 0 0 1 17 9l2 6v3H4a1 1 0 0 1-1-1v-2Zm2 0h14M7 18v1m10-1v1" /><circle cx="7" cy="15" r="1.5" /><circle cx="17" cy="15" r="1.5" /></svg>}
          {view.label}
          <span className="gallery-mode-count">{view.photos.length}</span>
        </button>)}
      </div>}

      <div className="car-gallery-stage" id="car-gallery-panel" role="tabpanel" aria-labelledby={`gallery-tab-${currentView?.id || 'exterior'}`}>
        <div className="car-gallery-photo" style={{ '--photo-zoom': zoom }}>
          <CarImage src={viewPhotos[active]} alt={`${title}, ${currentView?.label.toLowerCase()} photo ${active + 1} of ${total}`} priority sizes="(max-width:960px) 100vw, 720px" />
        </div>
        <div className="car-gallery-topline">
          <span className="gallery-chip"><span aria-hidden="true">◉</span> {currentView?.label} photos</span>
          <span className="gallery-count">{String(active + 1).padStart(2, '0')} <span>/ {String(total).padStart(2, '0')}</span></span>
        </div>
        {total > 1 && <>
          <button className="gallery-arrow gallery-arrow-prev" type="button" onClick={() => showPhoto(active - 1)} aria-label="Previous car photo"><Chevron direction="left" /></button>
          <button className="gallery-arrow gallery-arrow-next" type="button" onClick={() => showPhoto(active + 1)} aria-label="Next car photo"><Chevron direction="right" /></button>
        </>}
        <div className="car-gallery-tools" aria-label="Photo viewing controls">
          {total > 1 && <button className={`gallery-tool-button gallery-play-button${playing ? ' is-playing' : ''}`} type="button" aria-pressed={playing} onClick={() => setPlaying((value) => !value)} aria-label={playing ? 'Pause promotional photo showcase' : 'Play promotional photo showcase'} title={playing ? 'Pause showcase' : 'Play showcase'}>
            {playing ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6v12m6-12v12" /></svg> : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 5 11 7-11 7z" /></svg>}
          </button>}
          <label className="zoom-control" title="Zoom photo">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.3" /><path d="m16 16 4.3 4.3M10.8 8v5.6M8 10.8h5.6" /></svg>
            <span className="sr-only">Zoom photo</span>
            <input type="range" min="1" max="2" step="0.1" value={zoom} onChange={(event) => setZoom(Number(event.target.value))} aria-label="Photo zoom" />
            <span>{zoom.toFixed(1)}×</span>
          </label>
          <button className="gallery-tool-button" type="button" onClick={() => galleryRef.current?.requestFullscreen?.()} aria-label="View photo fullscreen" title="Fullscreen">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4" /></svg>
          </button>
        </div>
      </div>

      {total > 1 && <div className="car-gallery-rail" aria-label={`Browse ${currentView?.label.toLowerCase()} photos`}>
        <div className="gallery-thumbs">{viewPhotos.map((photo, index) => <button key={`${photo}-${index}`} type="button" aria-pressed={index === active} aria-label={`Show ${currentView.label.toLowerCase()} photo ${index + 1}`} onClick={() => showPhoto(index)}><CarImage src={photo} alt="" sizes="96px" /></button>)}</div>
        <div className="gallery-scrubber"><span>01</span><input type="range" min="0" max={total - 1} step="1" value={active} onChange={(event) => showPhoto(Number(event.target.value))} aria-label={`Browse ${currentView.label.toLowerCase()} photos`} /><span>{String(total).padStart(2, '0')}</span></div>
      </div>}
    </section>
  );
}
