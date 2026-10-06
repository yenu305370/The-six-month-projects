'use client';

import Image from 'next/image';

export default function DishCard({ dish, priority = false }) {
  const sizes = '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw';

  return (
    <article
      style={{
        background: 'linear-gradient(180deg, #fff 0%, #fff7ed 100%)',
        border: '1px solid #fdba74',
        borderRadius: 18,
        padding: 18,
        boxShadow: '0 8px 18px rgba(249,115,22,0.08)',
        overflow: 'hidden',
      }}
    >
      <div style={{ position: 'relative', width: '100%', height: 220, overflow: 'hidden', borderRadius: 14, marginBottom: 16 }}>
        <Image
          src={dish.imageUrl}
          alt={dish.imageAlt || dish.name}
          fill
          priority={priority}
          sizes={sizes}
          style={{ objectFit: 'cover' }}
        />
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <span
          style={{
            display: 'inline-block',
            background: '#fed7aa',
            color: '#9a4d13',
            fontSize: 11,
            fontWeight: 800,
            padding: '6px 10px',
            borderRadius: 999,
          }}
        >
          {dish.isAvailable ? 'Available' : 'Unavailable'}
        </span>

        <span style={{ fontWeight: 800, color: '#ea580c' }}>ETB {dish.price}</span>
      </div>

      <h2 style={{ margin: '0 0 8px', fontSize: '1.35rem', color: '#111827' }}>{dish.name}</h2>
      <p style={{ margin: '0 0 12px', color: '#6b7280', fontWeight: 600 }}>{dish.category}</p>
      <p style={{ margin: '0 0 16px', lineHeight: 1.6, color: '#374151' }}>{dish.description}</p>

      <a
        href={dish.imageSourceUrl}
        target="_blank"
        rel="noreferrer"
        style={{ display: 'inline-block', marginBottom: 12, color: '#7c2d12', fontSize: 12 }}
      >
        Photo source and license
      </a>
    </article>
  );
}
