const dishes = [
  {
    id: "doro-wot",
    name: "Doro Wot",
    category: "Ethiopian",
    price: 280,
    description:
      "Traditional Ethiopian chicken stew prepared with berbere, onions, garlic and Ethiopian spices.",
    image: "🍗",
    popular: true,
  },
  {
    id: "kitfo",
    name: "Kitfo",
    category: "Ethiopian",
    price: 320,
    description:
      "Minced beef seasoned with mitmita and clarified spiced butter, served with traditional sides.",
    image: "🥩",
    popular: true,
  },
  {
    id: "shiro",
    name: "Shiro",
    category: "Vegetarian",
    price: 180,
    description:
      "Smooth chickpea stew cooked with Ethiopian spices and served with injera.",
    image: "🥣",
    popular: true,
  },
  {
    id: "vegetable-pasta",
    name: "Vegetable Pasta",
    category: "Pasta",
    price: 220,
    description:
      "Fresh pasta with seasonal vegetables, tomato sauce and herbs.",
    image: "🍝",
    popular: false,
  },
  {
    id: "beef-pasta",
    name: "Beef Pasta",
    category: "Pasta",
    price: 260,
    description:
      "Pasta with seasoned beef, tomato sauce and fresh herbs.",
    image: "🍝",
    popular: false,
  },
  {
    id: "tibs",
    name: "Special Tibs",
    category: "Ethiopian",
    price: 300,
    description:
      "Sautéed beef with onions, peppers, rosemary and Ethiopian spices.",
    image: "🥘",
    popular: true,
  },
  {
    id: "vegetable-platter",
    name: "Vegetable Platter",
    category: "Vegetarian",
    price: 240,
    description:
      "A selection of Ethiopian vegetable dishes served with fresh injera.",
    image: "🥗",
    popular: false,
  },
  {
    id: "burger",
    name: "Addis Burger",
    category: "Fast Food",
    price: 250,
    description:
      "Juicy beef burger with cheese, lettuce, tomato and our house sauce.",
    image: "🍔",
    popular: false,
  },
];

export async function getDishes() {
  // Simulates server-side data fetching.
  await new Promise((resolve) => setTimeout(resolve, 300));

  return dishes;
}

export async function getDish(id) {
  const allDishes = await getDishes();

  return allDishes.find((dish) => dish.id === id) || null;
}

export async function getCategories() {
  const allDishes = await getDishes();

  return [...new Set(allDishes.map((dish) => dish.category))];
}

export async function getPopularDishes() {
  const allDishes = await getDishes();

  return allDishes.filter((dish) => dish.popular);
}
