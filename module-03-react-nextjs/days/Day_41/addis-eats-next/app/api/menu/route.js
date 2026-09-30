// app/api/menu/route.js
import { NextResponse } from 'next/server';

const allDishes = [
  { id: 1, name: 'Special Shekla Tibs', price: 15.0, description: 'Sizzling prime beef cubes sauteed with onions, rosemary, and jalapeños.' },
  { id: 2, name: 'Doro Wat', price: 17.5, description: 'Traditional slow-cooked chicken stew infused with berbere spice and hard-boiled egg.' },
  { id: 3, name: 'Shiro Tegabino', price: 12.0, description: 'Simmering clay pot of spiced chickpea flour stew served bubbling hot.' },
  { id: 4, name: 'Kitfo Special', price: 16.5, description: 'Finely minced lean beef seasoned with niter kibbeh and mitmita, served with ayib.' },
  { id: 5, name: 'Beyaynetu (Veggie Combo)', price: 14.0, description: 'Vibrant platter of lentils, split peas, collard greens, and cabbage on injera.' },
  { id: 6, name: 'Gomen Kitfo', price: 11.5, description: 'Finely chopped collard greens steamed with seasoned butter and cardamom.' },
  { id: 7, name: 'Derek Tibs', price: 15.5, description: 'Crispy pan-fried beef chunks served with awaze dipping sauce.' },
  { id: 8, name: 'Misir Wat', price: 10.5, description: 'Red split lentils simmered gently in rich, spicy berbere sauce.' },
  { id: 9, name: 'Kik Alicha', price: 10.0, description: 'Mild yellow split peas stewed with garlic, ginger, and turmeric.' },
  { id: 10, name: 'Fasolia & Karot', price: 10.5, description: 'Tender green beans and sliced carrots braised with caramelized onions.' },
  { id: 11, name: 'Fish Dullet', price: 13.5, description: 'Minced fresh tilapia sauteed with ginger, jalapeño, and Ethiopian spices.' },
  { id: 12, name: 'Bula Porridge', price: 9.0, description: 'Traditional enset starch porridge centered with spiced clarified butter and berbere.' },
];

export async function GET(request) {
  const { searchParams } = new URL(request.url);
 const page = Number.parseInt(searchParams.get('page') || '1', 10);
  const limit = Number.parseInt(searchParams.get('limit') || '6', 10);

  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;
  const paginatedItems = allDishes.slice(startIndex, endIndex);

  return NextResponse.json({
    items: paginatedItems,
    totalPages: Math.ceil(allDishes.length / limit),
    totalCount: allDishes.length,
    currentPage: page,
  });
}