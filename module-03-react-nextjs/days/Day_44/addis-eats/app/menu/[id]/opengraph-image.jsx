import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = 'Dish preview on Addis Eats';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

async function getDish(id) {
  // Use the same data-fetching function as page.js
  return {
    id,
    name: 'Doro Wat',
    price: 18.5,
    currency: 'ETB',
    summary: 'Spicy slow-cooked chicken stew simmered with berbere, garlic, and hard-boiled eggs served with injera.',
  };
}

export default async function OpenGraphImage({ params }) {
  const { id } = await params;
  const dish = await getDish(id);

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '60px',
          backgroundColor: '#fffaf3',
          fontFamily: 'sans-serif',
          border: '16px solid #fed7aa',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <span style={{ fontSize: 48 }}>🍲</span>
            <span style={{ fontSize: 36, fontWeight: 800, color: '#c2410c' }}>
              Addis Eats
            </span>
          </div>
          <span
            style={{
              fontSize: 36,
              fontWeight: 800,
              backgroundColor: '#fed7aa',
              color: '#9a3412',
              padding: '8px 20px',
              borderRadius: '12px',
            }}
          >
            {dish?.currency || 'ETB'} {dish ? Number(dish.price).toFixed(2) : ''}
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h1
            style={{
              fontSize: 64,
              fontWeight: 900,
              color: '#0f172a',
              margin: 0,
              lineHeight: 1.1,
            }}
          >
            {dish?.name || 'Ethiopian Dish'}
          </h1>
          <p
            style={{
              fontSize: 28,
              color: '#475569',
              margin: 0,
              maxWidth: '960px',
              lineHeight: 1.4,
            }}
          >
            {dish?.summary || 'Order authentic Ethiopian cuisine with fast delivery.'}
          </p>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 22, color: '#94a3b8' }}>
          <span>Order online with live tracking</span>
          <span>addiseats.com</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}