export const dishes = [
  { id: 'dish_1', name: 'Royal Doro Wat', price: 450, category: 'Signature', description: 'Traditional slow-cooked spiced chicken stew with organic boiled eggs and artisanal injera.', imageUrl: '/images/Special%20Doro%20Wat.jpg', isFeatured: true, rating: 4.9, prepTime: '25 min' },
  { id: 'dish_2', name: 'Grand Beyaynetu', price: 350, category: 'Vegetarian', description: 'Luxury selection of 12 seasonal organic stews, lentils, and fresh garden vegetables.', imageUrl: '/images/ethiopian-beyaynetu.jpg', isFeatured: true, isFasting: true, rating: 4.8, prepTime: '15 min' },
  { id: 'dish_3', name: 'Gored Gored', price: 500, category: 'Meat', description: 'Tender cubes of beef tossed with mitmita and spiced clarified butter, served Ethiopian-style with injera.', imageUrl: '/images/Tender%20Gored%20Gored.jpg', isFeatured: true, rating: 5.0, prepTime: '20 min' },
  { id: 'dish_4', name: 'Special Shekla Tibs', price: 480, category: 'Meat', description: 'Sizzling ribeye strips served over hot charcoal in a traditional clay vessel.', imageUrl: '/images/ethiopian-shekla-tibs.jpg', isFeatured: true, rating: 4.9, prepTime: '20 min' },
  { id: 'dish_5', name: 'Injera Fitfit', price: 260, category: 'Traditional', description: 'Shredded house injera infused with rich berbere reduction and aromatic garlic.', imageUrl: '/images/ethiopian-injera-fitfit.jpg', isFeatured: false, rating: 4.5, prepTime: '12 min' },
  { id: 'dish_6', name: 'Sautéed Beef Tibs', price: 420, category: 'Meat', description: 'Pan-seared beef cubes tossed with fresh rosemary, jalapeños, and sweet red onions.', imageUrl: '/images/Shekla%20Claypot%20Tibs.jpg', isFeatured: false, rating: 4.7, prepTime: '18 min' },
  { id: 'dish_7', name: 'Artisanal Shiro Wat', price: 240, category: 'Vegetarian', description: 'Velvety sun-dried chickpea puree simmered in copper pots with garlic and berbere.', imageUrl: '/images/Bozena%20Shiro%20Wat.jpg', isFeatured: false, isFasting: true, rating: 4.8, prepTime: '15 min' },
  { id: 'dish_8', name: 'Gomen Kitfo Deluxe', price: 290, category: 'Vegetarian', description: 'Finely chopped collard greens with spiced clarified butter and fresh ayib cheese.', imageUrl: '/images/ethiopian-gomen-kitfo.jpg', isFeatured: false, rating: 4.6, prepTime: '15 min' },
  { id: 'dish_9', name: 'Spicy Misir Wat', price: 230, category: 'Vegetarian', description: 'Red split lentils slow-cooked in rich berbere gravy and virgin sesame oil.', imageUrl: '/images/Spicy%20Misir%20Wat.jpg', isFeatured: false, isFasting: true, rating: 4.7, prepTime: '15 min' },
  { id: 'dish_10', name: 'Turmeric Kik Alicha', price: 210, category: 'Vegetarian', description: 'Mild yellow split peas stewed with fresh ginger, garlic, and organic turmeric.', imageUrl: '/images/ethiopian-kik-alicha.jpg', isFeatured: false, isFasting: true, rating: 4.4, prepTime: '15 min' },
  { id: 'dish_11', name: 'Special Dulet', price: 340, category: 'Meat', description: 'Finely minced lamb tripe, liver, and lean beef sauteed with mitmita and kibbeh.', imageUrl: '/images/Spacial%20Dulet1.webp', isFeatured: false, rating: 4.5, prepTime: '15 min' },
  { id: 'dish_12', name: 'Quanta Firfir', price: 360, category: 'Traditional', description: 'Crispy sun-dried beef jerky simmered in spiced sauce and folded into soft injera.', imageUrl: '/images/ethiopian-quanta-firfir.jpg', isFeatured: false, rating: 4.8, prepTime: '18 min' },
  { id: 'dish_13', name: 'Lake Tana Asa Wat', price: 320, category: 'Seafood', description: 'Fresh tilapia fillets slow-poached in a fragrant tomato-berbere curry sauce.', imageUrl: '/images/ethiopian-asa-wat.jpg', isFeatured: false, rating: 4.6, prepTime: '22 min' },
  { id: 'dish_14', name: 'Tikil Gomen & Dinich', price: 220, category: 'Vegetarian', description: 'A comforting Ethiopian cabbage and potato stew with carrots, gently simmered with turmeric, garlic, and ginger. A satisfying fasting favorite.', imageUrl: '/images/Tikil%20Gomen%20and%20Dinich.jpg', isFeatured: false, isFasting: true, rating: 4.9, prepTime: '18 min' },
  { id: 'dish_15', name: 'Highland Genfo', price: 250, category: 'Breakfast', description: 'Traditional roasted barley porridge with a crater of spiced kibbeh and mitmita.', imageUrl: '/images/ethiopian-genfo.jpg', isFeatured: false, rating: 4.7, prepTime: '15 min' },
  { id: 'dish_16', name: 'Macher', price: 300, category: 'Traditional', description: 'A comforting Ethiopian-style stew simmered with aromatic spices and served with fresh injera.', imageUrl: '/images/ethiopian-macher-fish-stew.jpg', isFeatured: false, rating: 4.5, prepTime: '18 min' },
];

export function getDishSlug(name) {
  return name
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function findDishByIdentifier(identifier) {
  const normalizedIdentifier = String(identifier ?? '').trim().toLowerCase();
  return dishes.find(
    (dish) =>
      dish.id.toLowerCase() === normalizedIdentifier ||
      getDishSlug(dish.name) === normalizedIdentifier
  );
}

export const activeOrders = [
  {
    id: 'ORD-9021',
    userId: 'usr_123',
    customerName: 'Yenenesh Shaka',
    neighborhood: 'Bole',
    total: 1300,
    status: 'PREPARING',
    createdAt: new Date().toISOString(),
    items: [
      { name: 'Royal Doro Wat', quantity: 2, price: 450 },
      { name: 'Special Prime Kitfo', quantity: 1, price: 400 },
    ],
  },
  {
    id: 'ORD-9022',
    userId: 'usr_456',
    customerName: 'Abebe Bikila',
    neighborhood: 'Kazanchis',
    total: 350,
    status: 'ON_THE_WAY',
    createdAt: new Date(Date.now() - 3600000).toISOString(),
    items: [{ name: 'Grand Beyaynetu', quantity: 1, price: 350 }],
  },
  {
    id: 'ORD-9016',
    userId: 'usr_123',
    customerName: 'Demo Customer',
    neighborhood: 'Bole',
    total: 450,
    status: 'DELIVERED',
    createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    items: [{ name: 'Royal Doro Wat', quantity: 1, price: 450 }],
  },
  {
    id: 'ORD-9017',
    userId: 'usr_123',
    customerName: 'Demo Customer',
    neighborhood: 'Kazanchis',
    total: 350,
    status: 'DELIVERED',
    createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
    items: [{ name: 'Grand Beyaynetu', quantity: 1, price: 350 }],
  },
  {
    id: 'ORD-9018',
    userId: 'usr_123',
    customerName: 'Demo Customer',
    neighborhood: 'Piassa',
    total: 240,
    status: 'CANCELLED',
    createdAt: new Date(Date.now() - 4 * 86400000).toISOString(),
    items: [{ name: 'Artisanal Shiro Wat', quantity: 1, price: 240 }],
  },
  {
    id: 'ORD-9019',
    userId: 'usr_123',
    customerName: 'Demo Customer',
    neighborhood: 'Lideta',
    total: 420,
    status: 'PENDING',
    createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
    items: [{ name: 'Sautéed Beef Tibs', quantity: 1, price: 420 }],
  },
  {
    id: 'ORD-9020',
    userId: 'usr_123',
    customerName: 'Demo Customer',
    neighborhood: 'Arat Kilo',
    total: 230,
    status: 'PREPARING',
    createdAt: new Date(Date.now() - 6 * 86400000).toISOString(),
    items: [{ name: 'Spicy Misir Wat', quantity: 1, price: 230 }],
  },
  {
    id: 'ORD-9023',
    userId: 'usr_123',
    customerName: 'Demo Customer',
    neighborhood: 'Bole',
    total: 500,
    status: 'DELIVERED',
    createdAt: new Date(Date.now() - 7 * 86400000).toISOString(),
    items: [{ name: 'Gored Gored', quantity: 1, price: 500 }],
  },
  {
    id: 'ORD-9024',
    userId: 'usr_123',
    customerName: 'Demo Customer',
    neighborhood: 'Kazanchis',
    total: 480,
    status: 'DELIVERED',
    createdAt: new Date(Date.now() - 8 * 86400000).toISOString(),
    items: [{ name: 'Special Shekla Tibs', quantity: 1, price: 480 }],
  },
  {
    id: 'ORD-9025',
    userId: 'usr_123',
    customerName: 'Demo Customer',
    neighborhood: 'Piassa',
    total: 260,
    status: 'CANCELLED',
    createdAt: new Date(Date.now() - 9 * 86400000).toISOString(),
    items: [{ name: 'Injera Fitfit', quantity: 1, price: 260 }],
  },
  {
    id: 'ORD-9026',
    userId: 'usr_123',
    customerName: 'Demo Customer',
    neighborhood: 'Lideta',
    total: 290,
    status: 'DELIVERED',
    createdAt: new Date(Date.now() - 10 * 86400000).toISOString(),
    items: [{ name: 'Gomen Kitfo Deluxe', quantity: 1, price: 290 }],
  },
  {
    id: 'ORD-9027',
    userId: 'usr_123',
    customerName: 'Demo Customer',
    neighborhood: 'Arat Kilo',
    total: 210,
    status: 'DELIVERED',
    createdAt: new Date(Date.now() - 11 * 86400000).toISOString(),
    items: [{ name: 'Turmeric Kik Alicha', quantity: 1, price: 210 }],
  },
  {
    id: 'ORD-9028',
    userId: 'usr_123',
    customerName: 'Demo Customer',
    neighborhood: 'Bole',
    total: 360,
    status: 'PREPARING',
    createdAt: new Date(Date.now() - 12 * 86400000).toISOString(),
    items: [{ name: 'Quanta Firfir', quantity: 1, price: 360 }],
  },
  {
    id: 'ORD-9029',
    userId: 'usr_123',
    customerName: 'Demo Customer',
    neighborhood: 'Kazanchis',
    total: 320,
    status: 'DELIVERED',
    createdAt: new Date(Date.now() - 13 * 86400000).toISOString(),
    items: [{ name: 'Lake Tana Asa Wat', quantity: 1, price: 320 }],
  },
  {
    id: 'ORD-9030',
    userId: 'usr_123',
    customerName: 'Demo Customer',
    neighborhood: 'Piassa',
    total: 220,
    status: 'CANCELLED',
    createdAt: new Date(Date.now() - 14 * 86400000).toISOString(),
    items: [{ name: 'Tikil Gomen & Dinich', quantity: 1, price: 220 }],
  },
  {
    id: 'ORD-9031',
    userId: 'usr_123',
    customerName: 'Demo Customer',
    neighborhood: 'Lideta',
    total: 250,
    status: 'DELIVERED',
    createdAt: new Date(Date.now() - 15 * 86400000).toISOString(),
    items: [{ name: 'Highland Genfo', quantity: 1, price: 250 }],
  },
  {
    id: 'ORD-9032',
    userId: 'usr_123',
    customerName: 'Demo Customer',
    neighborhood: 'Arat Kilo',
    total: 300,
    status: 'DELIVERED',
    createdAt: new Date(Date.now() - 16 * 86400000).toISOString(),
    items: [{ name: 'Macher', quantity: 1, price: 300 }],
  },
];

export async function getDishes(searchQuery = '', category = 'All') {
  let filtered = [...dishes];

  if (category && category !== 'All') {
    filtered = filtered.filter((d) => d.category === category);
  }

  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    filtered = filtered.filter(
      (d) => d.name.toLowerCase().includes(q) || d.description.toLowerCase().includes(q)
    );
  }

  return filtered;
}

export async function getOrdersForUser(userId) {
  return activeOrders.filter((o) => o.userId === userId);
}
