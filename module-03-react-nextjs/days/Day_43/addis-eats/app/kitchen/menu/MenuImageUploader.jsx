'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';

const categories = [
  { label: 'Traditional', value: 'traditional' },
  { label: 'Fasting', value: 'fasting' },
  { label: 'Starters', value: 'starter' },
  { label: 'Drinks', value: 'drink' },
  { label: 'Desserts', value: 'dessert' },
  { label: 'Combo', value: 'combo' },
];

const fieldStyle = {
  width: '100%',
  boxSizing: 'border-box',
  border: '1px solid #cbd5e1',
  borderRadius: 6,
  padding: '11px 12px',
  font: 'inherit',
  background: '#fff',
};

const labelStyle = {
  display: 'grid',
  gap: 7,
  color: '#334155',
  fontWeight: 650,
};

export default function MenuImageUploader() {
  const [category, setCategory] = useState('traditional');
  const [selectedImage, setSelectedImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [savedItem, setSavedItem] = useState(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleImageChange = (event) => {
    const image = event.target.files?.[0] || null;
    setError('');
    setSavedItem(null);

    if (!image) {
      setSelectedImage(null);
      setPreviewUrl('');
      return;
    }

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(image.type)) {
      setSelectedImage(null);
      setPreviewUrl('');
      setError('Choose a JPG, PNG, or WebP image.');
      event.target.value = '';
      return;
    }

    if (image.size > 5 * 1024 * 1024) {
      setSelectedImage(null);
      setPreviewUrl('');
      setError('Images must be 5 MB or smaller.');
      event.target.value = '';
      return;
    }

    setSelectedImage(image);
    setPreviewUrl(URL.createObjectURL(image));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSavedItem(null);

    if (!selectedImage) {
      setError('Choose a dish image before uploading.');
      return;
    }

    const form = event.currentTarget;
    setSaving(true);

    try {
      const response = await fetch('/api/menu', {
        method: 'POST',
        body: new FormData(form),
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'The menu item could not be saved.');
      }

      setSavedItem(result.item);
      form.reset();
      setCategory('traditional');
      setSelectedImage(null);
      setPreviewUrl('');
    } catch (uploadError) {
      setError(uploadError.message || 'Upload failed. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <main style={{ maxWidth: 940, margin: '12px auto 48px' }}>
      <header style={{ marginBottom: 28, borderBottom: '1px solid #e2e8f0', paddingBottom: 20 }}>
        <p style={{ margin: '0 0 8px', color: '#c2410c', fontSize: 12, fontWeight: 800, textTransform: 'uppercase' }}>
          Staff menu tools
        </p>
        <h1 style={{ margin: 0, color: '#172033', fontSize: '2rem' }}>Upload a dish photo</h1>
        <p style={{ margin: '8px 0 0', color: '#64748b' }}>
          Add a dish with its category and image. It will appear in the public menu.
        </p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(280px, 0.8fr)', gap: 32, alignItems: 'start' }}>
        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 18 }}>
          <label style={labelStyle}>
            <span>Dish name</span>
            <input name="name" required maxLength={100} style={fieldStyle} placeholder="For example, Doro Wat" />
          </label>

          <label style={labelStyle}>
            <span>Category</span>
            <select name="category" value={category} onChange={(event) => setCategory(event.target.value)} style={fieldStyle}>
              {categories.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </label>

          <label style={labelStyle}>
            <span>Price (ETB)</span>
            <input name="price" type="number" min="0" step="0.01" required style={fieldStyle} placeholder="450" />
          </label>

          <label style={labelStyle}>
            <span>Dish description</span>
            <textarea name="description" maxLength={500} rows={3} style={{ ...fieldStyle, resize: 'vertical' }} placeholder="Describe the dish and its ingredients" />
          </label>

          <label style={labelStyle}>
            <span>Dish photo</span>
            <input
              name="image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              required
              onChange={handleImageChange}
              style={{ ...fieldStyle, padding: 9 }}
            />
            <span style={{ color: '#64748b', fontSize: 13 }}>JPG, PNG, or WebP, up to 5 MB.</span>
          </label>

          {error && <p role="alert" style={{ margin: 0, color: '#b91c1c', fontWeight: 650 }}>{error}</p>}
          {savedItem && (
            <output aria-live="polite" style={{ display: 'block', margin: 0, color: '#166534', fontWeight: 650 }}>
              {savedItem.name} was added to {categories.find((option) => option.value === savedItem.category)?.label}.
              {' '}<Link href="/menu" style={{ color: '#9a3412' }}>View menu</Link>
            </output>
          )}

          <button
            type="submit"
            disabled={saving}
            style={{
              justifySelf: 'start',
              border: 0,
              borderRadius: 6,
              padding: '12px 18px',
              background: saving ? '#94a3b8' : '#ea580c',
              color: '#fff',
              fontWeight: 750,
              cursor: saving ? 'wait' : 'pointer',
            }}
          >
            {saving ? 'Uploading…' : 'Upload and add dish'}
          </button>
        </form>

        <aside aria-label="Image preview" style={{ borderTop: '3px solid #ea580c', paddingTop: 14 }}>
          <p style={{ margin: '0 0 10px', color: '#334155', fontWeight: 750 }}>Preview · {categories.find((option) => option.value === category)?.label}</p>
          {previewUrl ? (
            <Image src={previewUrl} alt="Selected dish preview" width={600} height={450} unoptimized style={{ display: 'block', width: '100%', aspectRatio: '4 / 3', objectFit: 'cover', borderRadius: 6, background: '#f1f5f9' }} />
          ) : (
            <div style={{ display: 'grid', placeItems: 'center', width: '100%', aspectRatio: '4 / 3', border: '1px dashed #cbd5e1', borderRadius: 6, color: '#64748b', background: '#f8fafc' }}>
              Select an image to preview it
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}
