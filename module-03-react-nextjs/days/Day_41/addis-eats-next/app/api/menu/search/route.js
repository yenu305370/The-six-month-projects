// app/api/menu/search/route.js
import { NextResponse } from 'next/server';

const dishCatalog = [
  { id: 1, name: 'Special Shekla Tibs', price: 15.0, category: 'Beef' },
  { id: 2, name: 'Doro Wat', price: 17.5, category: 'Poultry' },
  { id: 3, name: 'Shiro Tegabino', price: 12.0, category: 'Vegetarian' },
  { id: 4, name: 'Kitfo Special', price: 16.5, category: 'Beef' },
  { id: 5, name: 'Beyaynetu (Veggie Combo)', price: 14.0, category: 'Vegetarian' },
  { id: 6, name: 'Gomen Kitfo', price: 11.5, category: 'Vegetarian' },
  { id: 7, name: 'Derek Tibs', price: 15.5, category: 'Beef' },
  { id: 8, name: 'Misir Wat', price: 10.5, category: 'Vegetarian' },
];

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const query = (searchParams.get('q') || '').toLowerCase().trim();

  if (!query) {
    return NextResponse.json([]);
  }

  const matches = dishCatalog.filter((dish) =>
    dish.name.toLowerCase().includes(query) || dish.category.toLowerCase().includes(query)
  );

  return NextResponse.json(matches);
}