'use client';
import { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Field, Alert } from './ui';
import { useToast } from './Providers';
import { INTERIOR_PHOTOS, NEIGHBOURHOODS, PHOTO_CHOICES } from '@/lib/seed';
import { saveListing } from '@/lib/actions';

export default function CarForm({ car }) {
  const router = useRouter(); const toast = useToast();
  const [v, setV] = useState({ make: car?.make || '', model: car?.model || '', year: car?.year || '', transmission: car?.transmission || '', seats: car?.seats || '', neighbourhood: car?.neighbourhood || '', pricePerDay: car?.pricePerDay || '', description: car?.description || '', photos: car?.photos || [], sidePhotos: car?.sidePhotos || [], interiorPhotos: car?.interiorPhotos || [] });
  const [errors, setErrors] = useState({}); const [formErr, setFormErr] = useState('');
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value });
  const togglePhoto = (field, p) => setV({ ...v, [field]: v[field].includes(p) ? v[field].filter((x) => x !== p) : [...v[field], p] });
  const submit = (e) => {
    e.preventDefault();
    const r = saveListing(v, car?.id);
    if (!r.ok) { setErrors(r.errors || {}); setFormErr(r.error); toast(r.error, 'error'); return; }
    toast(car ? 'Listing saved.' : 'Listing created and sent for admin approval.'); router.push('/owner/cars');
  };
  const inp = (id, label, props = {}) => (<Field id={id} label={label} error={errors[id]}><input id={id} className="input" value={v[id]} onChange={set(id)} aria-invalid={!!errors[id]} aria-describedby={errors[id] ? `${id}-err` : undefined} {...props} /></Field>);
  const photoPicker = (field, title, description, choices) => (
    <fieldset className="photo-section">
      <legend>{title}</legend>
      <p className="small muted">{description}</p>
      <div className="photo-pick">{[...new Set(choices)].map((src) => (
        <label key={`${field}-${src}`} aria-label={`${title}: ${src.split('/').pop()}`}>
          <input type="checkbox" checked={v[field].includes(src)} onChange={() => togglePhoto(field, src)} />
          <Image src={src} alt="" width={320} height={200} sizes="(max-width: 600px) 50vw, 220px" />
          <span>{v[field].includes(src) ? 'Selected' : 'Add photo'}</span>
        </label>))}</div>
      {errors[field] && <span className="err">{errors[field]}</span>}
    </fieldset>
  );
  return (
    <form onSubmit={submit} className="card stack" noValidate>
      {formErr && <Alert type="error">{formErr}</Alert>}
      <div className="form-grid">
        {inp('make', 'Make')}{inp('model', 'Model')}{inp('year', 'Year', { type: 'number', inputMode: 'numeric' })}
        <Field id="transmission" label="Transmission" error={errors.transmission}><select id="transmission" className="select" value={v.transmission} onChange={set('transmission')} aria-invalid={!!errors.transmission}><option value="">Choose…</option><option>Automatic</option><option>Manual</option></select></Field>
        {inp('seats', 'Seats', { type: 'number', inputMode: 'numeric' })}
        <Field id="neighbourhood" label="Neighbourhood" error={errors.neighbourhood}><select id="neighbourhood" className="select" value={v.neighbourhood} onChange={set('neighbourhood')} aria-invalid={!!errors.neighbourhood}><option value="">Choose…</option>{Object.keys(NEIGHBOURHOODS).map((n) => <option key={n}>{n}</option>)}</select></Field>
        {inp('pricePerDay', 'Price per day (ETB)', { type: 'number', inputMode: 'numeric' })}
      </div>
      <Field id="description" label="Description" error={errors.description} hint="20–600 characters."><textarea id="description" className="textarea" value={v.description} onChange={set('description')} aria-invalid={!!errors.description} /></Field>
      {photoPicker('photos', 'Exterior and feature photos', 'Choose the main promotional photos for the listing. At least one is required.', PHOTO_CHOICES.flatMap((p) => [p.a, p.b]))}
      {photoPicker('sidePhotos', 'Side views', 'Add side-profile photos so renters can inspect the car from more angles.', PHOTO_CHOICES.flatMap((p) => [p.a, p.b]))}
      {photoPicker('interiorPhotos', 'Interior views', 'Show the dashboard and cabin. These photos appear in the Interior tab.', INTERIOR_PHOTOS)}
      <div className="row"><button className="btn btn-primary" type="submit">Save listing</button><button className="btn btn-ghost" type="button" onClick={() => router.back()}>Cancel</button></div>
    </form>
  );
}
