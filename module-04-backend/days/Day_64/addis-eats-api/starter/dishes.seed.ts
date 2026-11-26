import type { Dish } from "./src/dishes/dish.types.js";

export const seedDishes: Dish[] = [
  { id: 1, restaurantId: 1, name: "Doro Wat", priceSantim: 85000 },
  { id: 2, restaurantId: 1, name: "Shiro Wat", priceSantim: 62000 },
  { id: 3, restaurantId: 2, name: "Beef Tibs", priceSantim: 124000 },
  { id: 4, restaurantId: 2, name: "Misir Wat", priceSantim: 50000 },
  { id: 5, restaurantId: 3, name: "Chechebsa", priceSantim: 43000 },
  { id: 6, restaurantId: 3, name: "Gomen Besiga", priceSantim: 54000 },
  { id: 7, restaurantId: 4, name: "Kitfo", priceSantim: 110000 },
  { id: 8, restaurantId: 4, name: "Key Sega Wat", priceSantim: 98000 },
];
