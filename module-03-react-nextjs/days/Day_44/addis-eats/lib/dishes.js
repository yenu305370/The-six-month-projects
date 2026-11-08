/**
 * @typedef {Object} Dish
 * @property {string} id
 * @property {string} name
 * @property {'tibs' | 'wats' | 'vegetarian' | 'breakfast' | 'drinks'} category
 * @property {number} price
 * @property {'ETB'} currency
 * @property {string} image - Path relative to the /public directory
 * @property {string} summary
 * @property {boolean} [isPopular]
 */

/** @type {Dish[]} */
export const DISHES = [
  // ==========================================
  // 1. Meat & Tibs (5 dishes)
  // ==========================================
  {
    id: 'special-beef-tibs',
    name: 'Special Sizzling Beef Tibs',
    category: 'tibs',
    price: 480,
    currency: 'ETB',
    image: '/dishes/special-tibs.jpg',
    summary: 'Prime cubed beef seared hot with rosemary, red onions, garlic, and fresh green chili.',
    isPopular: true,
  },
  {
    id: 'shekla-tibs',
    name: 'Shekla Claypot Tibs',
    category: 'tibs',
    price: 540,
    currency: 'ETB',
    image: '/dishes/shekla-tibs.jpg',
    summary: 'Charcoal-fired sizzling lamb tibs served over a hot clay brazier with awaze and fresh rosemary.',
    isPopular: true,
  },
  {
    id: 'gurage-kitfo',
    name: 'Special Gurage Kitfo',
    category: 'tibs',
    price: 560,
    currency: 'ETB',
    image: '/dishes/kitfo.jpg',
    summary: 'Freshly minced prime lean beef warmed gently in koseret-infused niter kibbeh and mitmita, served with ayib and gomen.',
    isPopular: true,
  },
  {
    id: 'tender-gored-gored',
    name: 'Tender Gored Gored',
    category: 'tibs',
    price: 510,
    currency: 'ETB',
    image: '/dishes/gored-gored.jpg',
    summary: 'Succulent lean raw beef cubes tossed in warm spiced butter and berbere awaze dip.',
  },
  {
    id: 'chikuz-tibs',
    name: 'Chikuz Ribs Tibs',
    category: 'tibs',
    price: 470,
    currency: 'ETB',
    image: '/dishes/chikuz-tibs.jpg',
    summary: 'Crisp and caramelized beef rib tips pan-fried with sweet shallots, green peppers, and garlic.',
  },

  // ==========================================
  // 2. Traditional Wats (4 dishes)
  // ==========================================
  {
    id: 'special-doro-wat',
    name: 'Special Doro Wat',
    category: 'wats',
    price: 520,
    currency: 'ETB',
    image: '/dishes/doro-wat.jpg',
    summary: 'Slow-simmered chicken drumsticks stewed in rich red berbere and spiced clarified butter with hard-boiled egg and injera.',
    isPopular: true,
  },
  {
    id: 'bozena-shiro-wat',
    name: 'Bozena Shiro Wat',
    category: 'wats',
    price: 380,
    currency: 'ETB',
    image: '/dishes/bozena-shiro.jpg',
    summary: 'Velvety roasted chickpea flour stew simmered with seasoned minced beef, garlic, and spiced clarified butter.',
  },
  {
    id: 'key-sega-wat',
    name: 'Key Sega Wat',
    category: 'wats',
    price: 450,
    currency: 'ETB',
    image: '/dishes/sega-wat.jpg',
    summary: 'Slow-cooked prime beef shank simmered in caramelized shallots, garlic, and fiery red berbere sauce.',
  },
  {
    id: 'alicha-sega-wat',
    name: 'Alicha Sega Wat',
    category: 'wats',
    price: 440,
    currency: 'ETB',
    image: '/dishes/alicha-wat.jpg',
    summary: 'Mild and aromatic beef stew cooked gently with garlic, ginger, sliced turmeric, and sweet onions.',
  },

  // ==========================================
  // 3. Vegetarian & Fasting (6 dishes)
  // ==========================================
  {
    id: 'royal-yetsom-beyaynetu',
    name: 'Royal Yetsom Beyaynetu',
    category: 'vegetarian',
    price: 390,
    currency: 'ETB',
    image: '/dishes/beyaynetu.jpg',
    summary: 'A generous feast of spicy lentils, yellow split peas, collard greens, beetroot, green beans, and salad over fresh injera.',
    isPopular: true,
  },
  {
    id: 'shiro-tegamino',
    name: 'Shiro Tegamino',
    category: 'vegetarian',
    price: 280,
    currency: 'ETB',
    image: '/dishes/shiro.jpg',
    summary: 'Simmering clay bowl of thick, spiced roasted chickpea flour served bubbling hot with fresh green chilies.',
    isPopular: true,
  },
  {
    id: 'spicy-misir-wat',
    name: 'Spicy Misir Wat',
    category: 'vegetarian',
    price: 240,
    currency: 'ETB',
    image: '/dishes/misir-wat.jpg',
    summary: 'Split red lentils slow-simmered in aromatic berbere, shallots, garlic, and korarima cardamom.',
  },
  {
    id: 'gomen-alicha',
    name: 'Gomen Alicha',
    category: 'vegetarian',
    price: 220,
    currency: 'ETB',
    image: '/dishes/gomen.jpg',
    summary: 'Tender collard greens sauteed with garlic, sweet red onions, and mild green peppers in pure sesame oil.',
  },
  {
    id: 'tikil-gomen',
    name: 'Tikil Gomen and Dinich',
    category: 'vegetarian',
    price: 230,
    currency: 'ETB',
    image: '/dishes/tikil-gomen.jpg',
    summary: 'Braised sweet cabbage, sliced carrots, and potatoes lightly tempered in turmeric oil and ginger.',
  },
  {
    id: 'mitad-baked-teff-injera',
    name: 'Mitad-Baked Teff Injera',
    category: 'vegetarian',
    price: 120,
    currency: 'ETB',
    image: '/dishes/injera.jpg',
    summary: 'Pure four-day fermented teff sourdough flatbread freshly baked with a soft honeycomb texture.',
  },

  // ==========================================
  // 4. Breakfast Specialties (4 dishes)
  // ==========================================
  {
    id: 'chechebsa-kita-firfir',
    name: 'Chechebsa Kita Firfir',
    category: 'breakfast',
    price: 310,
    currency: 'ETB',
    image: '/dishes/chechebsa.jpg',
    summary: 'Hand-torn pieces of pan-baked wheat flatbread tossed in hot spiced butter, berbere, and organic wild honey.',
    isPopular: true,
  },
  {
    id: 'enkulal-firfir',
    name: 'Special Enkulal Firfir',
    category: 'breakfast',
    price: 260,
    currency: 'ETB',
    image: '/dishes/enkulal-firfir.jpg',
    summary: 'Farm eggs scrambled with vine-ripened tomatoes, sweet onions, hot green peppers, and spiced butter.',
  },
  {
    id: 'ful-mudammas',
    name: 'Special Habesha Ful',
    category: 'breakfast',
    price: 270,
    currency: 'ETB',
    image: '/dishes/ful.jpg',
    summary: 'Crushed fava beans simmered with berbere and dressed with chopped egg, fresh ayib curd, tomato, and warm bread.',
  },
  {
    id: 'cracked-wheat-kinche',
    name: 'Cracked Wheat Kinche',
    category: 'breakfast',
    price: 200,
    currency: 'ETB',
    image: '/dishes/kinche.jpg',
    summary: 'Warm cracked whole wheat cooked soft and whipped with fragrant spiced clarified butter and ginger.',
  },

  // ==========================================
  // 5. Buna & Drinks (1 dish)
  // ==========================================
  {
    id: 'ethiopian-buna-ceremony',
    name: 'Jebena Buna Ceremony Pot',
    category: 'drinks',
    price: 160,
    currency: 'ETB',
    image: '/dishes/buna.jpg',
    summary: 'Freshly roasted Sidama beans brewed in an authentic black clay jebena, served with smoking frankincense and popcorn.',
    isPopular: true,
  },
];

export async function getAllDishes() {
  return DISHES;
}

export async function getDishById(id) {
  return DISHES.find((dish) => dish.id === id) || null;
}

export async function getDishesByCategory(category) {
  return DISHES.filter((dish) => dish.category === category);
}