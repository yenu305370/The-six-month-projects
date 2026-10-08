export const dishes = [
  { id: 'dish_1', name: 'Royal Doro Wat', price: 450, category: 'Signature', description: 'Traditional slow-cooked spiced chicken stew with organic boiled eggs and artisanal injera.', imageUrl: '/images/doro-wat.jpg', isFeatured: true, rating: 4.9, prepTime: '25 min' },
  { id: 'dish_2', name: 'Grand Beyaynetu', price: 350, category: 'Vegan', description: 'Luxury selection of 12 seasonal organic stews, lentils, and fresh garden vegetables.', imageUrl: '/images/beyaynetu.jpg', isFeatured: true, rating: 4.8, prepTime: '15 min' },
  { id: 'dish_3', name: 'Special Prime Kitfo', price: 500, category: 'Prime Meat', description: 'Premium minced tenderloin cooked with clarified spiced butter (niter kibbeh) and mitmita.', imageUrl: '/images/kitfo.jpg', isFeatured: true, rating: 5.0, prepTime: '20 min' },
  { id: 'dish_4', name: 'Special Shekla Tibs', price: 480, category: 'Prime Meat', description: 'Sizzling ribeye strips served over hot charcoal in a traditional clay vessel.', imageUrl: '/images/shekla-tibs.jpg', isFeatured: true, rating: 4.9, prepTime: '20 min' },
  { id: 'dish_5', name: 'Injera Fitfit', price: 260, category: 'Traditional', description: 'Shredded house injera infused with rich berbere reduction and aromatic garlic.', imageUrl: '/images/injera-fitfit.jpg', isFeatured: false, rating: 4.5, prepTime: '12 min' },
  { id: 'dish_6', name: 'Sautéed Beef Tibs', price: 420, category: 'Prime Meat', description: 'Pan-seared beef cubes tossed with fresh rosemary, jalapeños, and sweet red onions.', imageUrl: '/images/beef-tibs.jpg', isFeatured: false, rating: 4.7, prepTime: '18 min' },
  { id: 'dish_7', name: 'Artisanal Shiro Wat', price: 240, category: 'Vegan', description: 'Velvety sun-dried chickpea puree simmered in copper pots with garlic and berbere.', imageUrl: '/images/shiro-wat.jpg', isFeatured: false, rating: 4.8, prepTime: '15 min' },
  { id: 'dish_8', name: 'Gomen Kitfo Deluxe', price: 290, category: 'Vegetarian', description: 'Finely chopped collard greens with spiced clarified butter and fresh ayib cheese.', imageUrl: '/images/gomen-kitfo.jpg', isFeatured: false, rating: 4.6, prepTime: '15 min' },
  { id: 'dish_9', name: 'Spicy Misir Wat', price: 230, category: 'Vegan', description: 'Red split lentils slow-cooked in rich berbere gravy and virgin sesame oil.', imageUrl: '/images/misir-wat.jpg', isFeatured: false, rating: 4.7, prepTime: '15 min' },
  { id: 'dish_10', name: 'Turmeric Kik Alicha', price: 210, category: 'Vegan', description: 'Mild yellow split peas stewed with fresh ginger, garlic, and organic turmeric.', imageUrl: '/images/kik-alicha.jpg', isFeatured: false, rating: 4.4, prepTime: '15 min' },
  { id: 'dish_11', name: 'Special Dulet', price: 340, category: 'Specialty', description: 'Finely minced lamb tripe, liver, and lean beef sauteed with mitmita and kibbeh.', imageUrl: '/images/dulet.jpg', isFeatured: false, rating: 4.5, prepTime: '15 min' },
  { id: 'dish_12', name: 'Quanta Firfir', price: 360, category: 'Traditional', description: 'Crispy sun-dried beef jerky simmered in spiced sauce and folded into soft injera.', imageUrl: '/images/quanta-firfir.jpg', isFeatured: false, rating: 4.8, prepTime: '18 min' },
  { id: 'dish_13', name: 'Lake Tana Asa Wat', price: 320, category: 'Seafood', description: 'Fresh tilapia fillets slow-poached in a fragrant tomato-berbere curry sauce.', imageUrl: '/images/asa-wat.jpg', isFeatured: false, rating: 4.6, prepTime: '22 min' },
  { id: 'dish_14', name: 'Honey Chechebsa', price: 220, category: 'Breakfast', description: 'Pan-fried shredded flatbread tossed in spiced kibbeh and pure highland white honey.', imageUrl: '/images/chechebsa.jpg', isFeatured: false, rating: 4.9, prepTime: '10 min' },
  { id: 'dish_15', name: 'Highland Genfo', price: 250, category: 'Breakfast', description: 'Traditional roasted barley porridge with a crater of spiced kibbeh and mitmita.', imageUrl: '/images/genfo.jpg', isFeatured: false, rating: 4.7, prepTime: '15 min' },
  { id: 'dish_16', name: 'Executive Feast Platter', price: 850, category: 'Signature', description: 'The ultimate tasting board combining Royal Doro Wat, Prime Kitfo, and Grand Beyaynetu.', imageUrl: '/images/hero-banner.jpg', isFeatured: true, rating: 5.0, prepTime: '30 min' },
];

export const activeOrders = [
  {
    id: 'ORD-9021',
    userId: 'usr_123',
    customerName: 'Yenenesh Shaka',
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
    total: 350,
    status: 'ON_THE_WAY',
    createdAt: new Date(Date.now() - 3600000).toISOString(),
    items: [{ name: 'Grand Beyaynetu', quantity: 1, price: 350 }],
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