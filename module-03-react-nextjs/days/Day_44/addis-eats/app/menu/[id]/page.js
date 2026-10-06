import { notFound } from 'next/navigation';

// Replace with your real DB helper or API call (e.g. from '@/lib/menu' or prisma)
async function getDish(id) {
  // Example: const dish = await db.dish.findUnique({ where: { id } });
  // return dish;
  return {
    id,
    name: 'Doro Wat',
    price: 18.5,
    currency: 'ETB',
    summary: 'Spicy slow-cooked chicken stew simmered with berbere, garlic, and hard-boiled eggs served with injera.',
  };
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const dish = await getDish(id);

  if (!dish) {
    return {
      title: 'Dish Not Found',
    };
  }

  const formattedPrice = `${dish.currency || 'ETB'} ${Number(dish.price).toFixed(2)}`;
  const description = `${dish.name} - ${formattedPrice}. ${dish.summary}`;

  return {
    title: dish.name, // Matches "%s | Addis Eats" from RootLayout
    description,
    openGraph: {
      title: dish.name,
      description: dish.summary,
    },
  };
}

export default async function DishDetailPage({ params }) {
  const { id } = await params;
  const dish = await getDish(id);

  if (!dish) {
    notFound();
  }

  // Schema.org MenuItem JSON-LD
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'MenuItem',
    name: dish.name,
    description: dish.summary,
    offers: {
      '@type': 'Offer',
      price: dish.price,
      priceCurrency: dish.currency || 'ETB',
    },
  };

  return (
    <article style={{ maxWidth: '800px', margin: '0 auto' }}>
      {/* Structured Data Script */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <h1 style={{ fontSize: '2rem', color: '#c2410c', marginBottom: '8px' }}>
        {dish.name}
      </h1>
      <p style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#16a34a' }}>
        {dish.currency || 'ETB'} {Number(dish.price).toFixed(2)}
      </p>
      <p style={{ fontSize: '1.1rem', lineHeight: '1.6', color: '#334155' }}>
        {dish.summary}
      </p>
    </article>
  );
}