import { dishesSchema, dishSchema, orderSchema } from "./validation";

const rawDishes = [
  {
    id: 1,
    name: "Doro Wot",
    description: "Slow-simmered chicken drumstick in rich berbere sauce served with a hard-boiled egg.",
    price: 320,
    category: "Main Course",
    image: "/images/doro-wot.jpg",
    isSpecial: true,
  },
  {
    id: 2,
    name: "Sizzling Tibs",
    description: "Tender beef cubes sautéed with onions, rosemary, jalapeños, and spiced clarified butter.",
    price: 350,
    category: "Main Course",
    image: "/images/tibs.jpg",
    isSpecial: true,
  },
  {
    id: 3,
    name: "Shiro Tegabino",
    description: "Finely ground spiced chickpeas simmered with garlic and served bubbling hot in a clay pot.",
    price: 220,
    category: "Vegetarian",
    image: "/images/shiro.jpg",
    isSpecial: false,
  },
  {
    id: 4,
    name: "Special Kitfo",
    description: "Prime minced lean beef seasoned with niter kibbeh, mitmita, and ayib cheese.",
    price: 390,
    category: "Specialty",
    image: "/images/kitfo.jpg",
    isSpecial: true,
  },
  {
    id: 5,
    name: "Vegetarian Combo (Beyaynetu)",
    description: "A colorful sampler of split peas, red lentils, collard greens, cabbage, and beetroot on fresh injera.",
    price: 280,
    category: "Vegetarian",
    image: "/images/vegetarian-combo.jpg",
    isSpecial: false,
  },
  {
    id: 6,
    name: "Quanta Firfir",
    description: "Crispy dried cured beef jerky and shredded injera tossed in a rich, savory berbere sauce.",
    price: 260,
    category: "Breakfast",
    image: "/images/quanta-firfir.jpg",
    isSpecial: false,
  },
  {
    id: 7,
    name: "Gomen Be Siga",
    description: "Slow-braised collard greens sautéed with tender cuts of beef, onions, ginger, and garlic.",
    price: 300,
    category: "Main Course",
    image: "/images/gomen-besiga.jpg",
    isSpecial: false,
  },
  {
    id: 8,
    name: "Kik Alicha",
    description: "Gentle yellow split-pea stew flavored with turmeric, garlic, ginger, and sweet caramelized onions.",
    price: 210,
    category: "Vegetarian",
    image: "/images/kik-alicha.jpg",
    isSpecial: false,
  },
  {
    id: 9,
    name: "Misir Wot",
    description: "Red split lentils cooked in a fiery berbere reduction, aromatic herbs, and garlic.",
    price: 210,
    category: "Vegetarian",
    image: "/images/misir-wot.jpg",
    isSpecial: false,
  },
  {
    id: 10,
    name: "Derek Tibs",
    description: "Crispy pan-fried beef chunks tossed over high heat with sliced chilies and fresh rosemary sprigs.",
    price: 360,
    category: "Main Course",
    image: "/images/derek-tibs.jpg",
    isSpecial: true,
  },
  {
    id: 11,
    name: "Gored Gored",
    description: "Tender cubes of lean raw beef tossed in warm spiced butter and hot awaze paste.",
    price: 380,
    category: "Specialty",
    image: "/images/gored-gored.jpg",
    isSpecial: false,
  },
  {
    id: 12,
    name: "Chechebsa (Kita Firfir)",
    description: "Torn pieces of pan-baked flatbread pan-fried with spiced clarified butter and hot berbere.",
    price: 230,
    category: "Breakfast",
    image: "/images/chechebsa.jpg",
    isSpecial: false,
  },
  {
    id: 13,
    name: "Kinche",
    description: "Cracked wheat porridge seasoned with clarified spiced butter and mild herbs.",
    price: 180,
    category: "Breakfast",
    image: "/images/kinche.jpg",
    isSpecial: false,
  },
  {
    id: 14,
    name: "Dulet",
    description: "Traditional minced lamb tripe, liver, and lean beef sauteed with diced jalapeños, onions, and kibbeh.",
    price: 310,
    category: "Specialty",
    image: "/images/dulet.jpg",
    isSpecial: false,
  },
  {
    id: 15,
    name: "Special Firfir",
    description: "Shredded injera sautéed in berbere stew topped with fresh boiled eggs and seasoned curd.",
    price: 240,
    category: "Breakfast",
    image: "/images/firfir.jpg",
    isSpecial: false,
  },
  {
    id: 16,
    name: "Atakilt Wot",
    description: "Light vegetable medley of tender cabbage, carrots, and potatoes simmered with garlic and mild turmeric.",
    price: 200,
    category: "Vegetarian",
    image: "/images/atakilt-wot.jpg",
    isSpecial: false,
  },
  {
    id: 17,
    name: "Fasolia",
    description: "Caramelized green beans and carrot batons braised with sweet red onions and garlic.",
    price: 210,
    category: "Vegetarian",
    image: "/images/fasolia.jpg",
    isSpecial: false,
  },
  {
    id: 18,
    name: "Yebeg Wot",
    description: "Succulent braised lamb stewed on the bone in an aromatic, rich berbere gravy.",
    price: 340,
    category: "Main Course",
    image: "/images/yebeg-wot.jpg",
    isSpecial: true,
  },
  {
    id: 19,
    name: "Timatim Fitfit",
    description: "Chilled salad of torn injera, diced red onions, ripe tomatoes, and jalapeños tossed in lemon vinaigrette.",
    price: 190,
    category: "Vegetarian",
    image: "/images/timatim-fitfit.jpg",
    isSpecial: false,
  },
  {
    id: 20,
    name: "Traditional Genfo",
    description: "Wholesome barley and wheat porridge bowl centered with hot niter kibbeh and mitmita.",
    price: 220,
    category: "Breakfast",
    image: "/images/genfo.jpg",
    isSpecial: false,
  },
  {
    id: 21,
    name: "Special Ful Medames",
    description: "Mashed fava beans seasoned with cumin, diced tomatoes, hard-boiled egg, and sour cream.",
    price: 210,
    category: "Breakfast",
    image: "/images/ful-medames.jpg",
    isSpecial: false,
  },
];

const dishesResult = dishesSchema.safeParse(rawDishes);

if (!dishesResult.success) {
  console.error("Invalid dish data:", dishesResult.error);
  throw new Error("Menu data validation failed.");
}

export const dishes = dishesResult.data;
export const MENU_ITEMS = dishes;

export const CATEGORIES = [
  "All",
  ...new Set(dishes.map((dish) => dish.category)),
];

export const orders = [
  {
    id: "ORD-101",
    customerName: "Abebe Bikila",
    phone: "0911223344",
    orderType: "delivery",
    address: "Bole Medhanialem, Near Edna Mall",
    instructions: "Please bring extra injera.",
    items: [
      { id: 1, name: "Doro Wot", price: 320, quantity: 2 },
      { id: 3, name: "Shiro Tegabino", price: 220, quantity: 1 },
    ],
    subtotal: 860,
    deliveryFee: 100,
    totalAmount: 960,
    status: "Preparing",
    createdAt: new Date().toISOString(),
  },
];

export function getDishes() {
  return dishes;
}

export function getDish(id) {
  return getDishById(id);
}

export function getDishById(id) {
  const dish = dishes.find((item) => String(item.id) === String(id));
  if (!dish) return null;
  const result = dishSchema.safeParse(dish);
  return result.success ? result.data : null;
}

export function getDishesByCategory(category) {
  if (!category || category === "All") return dishes;
  const normalized = String(category).trim().toLowerCase();
  return dishes.filter((dish) => dish.category.toLowerCase() === normalized);
}

export function getOrders() {
  return orders;
}

export function getOrderById(id) {
  return orders.find((order) => String(order.id) === String(id)) || null;
}
export function addOrder(rawOrder) {
  const result = orderSchema.safeParse(rawOrder);
  if (!result.success) {
    console.error("Order Validation Failed:", result.error.issues);
    throw new Error(result.error.issues[0]?.message || "Invalid order data");
  }
  orders.unshift(result.data);
  return result.data;
}

export function updateOrderStatus(id, newStatus) {
  const orderIndex = orders.findIndex((o) => String(o.id) === String(id));
  if (orderIndex === -1) return null;
  orders[orderIndex].status = newStatus;
  return orders[orderIndex];
}