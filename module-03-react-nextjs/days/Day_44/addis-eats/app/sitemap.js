// Replace with your real DB getter function
async function getAllDishes() {
  return [
    { id: '1', updatedAt: new Date() },
    { id: '2', updatedAt: new Date() },
    { id: '3', updatedAt: new Date() },
  ];
}

export default async function sitemap() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://addiseats.com';
  const dishes = await getAllDishes();

  // Dynamic dish pages
  const dishEntries = dishes.map((dish) => ({
    url: `${baseUrl}/menu/${dish.id}`,
    lastModified: dish.updatedAt ? new Date(dish.updatedAt) : new Date(),
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  // Public static routes only
  const staticEntries = [
    {
      url: `${baseUrl}/`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/menu`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
  ];

  return [...staticEntries, ...dishEntries];
}