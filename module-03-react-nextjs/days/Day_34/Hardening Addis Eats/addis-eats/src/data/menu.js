// Addis Eats — full menu data (mirrors the plain-JS version)
export const MENU = [
  {
    id: "d1",
    name: "Special Doro Wat",
    category: "ethiopian",
    price: 480,
    image: "https://images.unsplash.com/photo-1567364816519-cbc9c4ffe1eb?w=400&h=280&fit=crop",
    description:
      "Free-range chicken slowly simmered in a fiery berbere and homemade niter kibbeh sauce, crowned with a hard-boiled egg. Served with teff injera.",
    ingredients: ["Chicken", "Berbere", "Niter Kibbeh", "Boiled Egg", "Injera"],
  },
  {
    id: "d2",
    name: "Shekla Tibs",
    category: "ethiopian",
    price: 420,
    image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=400&h=280&fit=crop",
    description:
      "Premium beef cuts marinated in traditional spices, served sizzling on a clay shekla burner with a side of spicy awaze dip.",
    ingredients: ["Beef Tenderloin", "Rosemary", "Garlic", "Chilies", "Awaze"],
  },
  {
    id: "d3",
    name: "Special Beyaynetu",
    category: "ethiopian",
    price: 290,
    image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400&h=280&fit=crop",
    description:
      "The classic fasting platter — misir, gomen, kik alicha, and fosolia on fresh teff injera.",
    ingredients: ["Shiro", "Misir Wat", "Gomen", "Fosolia", "Injera"],
  },
  {
    id: "d4",
    name: "Tegabino Shiro",
    category: "ethiopian",
    price: 250,
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=280&fit=crop",
    description:
      "Bubbling hot shiro in a traditional earthen pot, made from spiced chickpea flour and niter kibbeh.",
    ingredients: ["Chickpea Flour", "Garlic", "Tomato", "Niter Kibbeh", "Injera"],
  },
  {
    id: "d5",
    name: "Bole BBQ Beef Burger",
    category: "burgers",
    price: 350,
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=280&fit=crop",
    description:
      "Habesha-spiced beef patty topped with caramelized onions, cheddar, and smoky sauce on a brioche bun.",
    ingredients: ["Beef Patty", "Brioche Bun", "Cheddar", "Caramelized Onions", "BBQ Sauce"],
  },
  {
    id: "d6",
    name: "Zesty Crispy Chicken Burger",
    category: "burgers",
    price: 320,
    image: "https://images.unsplash.com/photo-1606755962773-d324e0a13086?w=400&h=280&fit=crop",
    description:
      "Crispy fried chicken glazed in sweet awaze-honey sauce, with fresh slaw and pickled jalapeños.",
    ingredients: ["Crispy Chicken", "Brioche Bun", "Coleslaw", "Jalapeños", "Awaze Honey"],
  },
  {
    id: "d7",
    name: "Smoky Mushroom Swiss Burger",
    category: "burgers",
    price: 360,
    image: "https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=400&h=280&fit=crop",
    description:
      "Beef patty with highland mushrooms sautéed in butter and korarima, topped with Swiss cheese.",
    ingredients: ["Beef Patty", "Swiss Cheese", "Mushrooms", "Korarima Aioli", "Arugula"],
  },
  {
    id: "d8",
    name: "Addis Meat Deluxe Pizza",
    category: "pizza",
    price: 490,
    image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&h=280&fit=crop",
    description:
      "Sourdough crust topped with minchet abish-style minced beef, mozzarella, and green chilies.",
    ingredients: ["Sourdough Crust", "Minced Beef", "Mozzarella", "Green Chilies", "Bell Peppers"],
  },
  {
    id: "d9",
    name: "Margherita Classica",
    category: "pizza",
    price: 390,
    image: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400&h=280&fit=crop",
    description:
      "Rift Valley tomatoes, local mozzarella, and Ethiopian besobila on a hand-stretched base.",
    ingredients: ["Tomatoes", "Mozzarella", "Besobila", "Olive Oil", "Sea Salt"],
  },
  {
    id: "d10",
    name: "Chicken BBQ Supreme Pizza",
    category: "pizza",
    price: 460,
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&h=280&fit=crop",
    description:
      "Woodfired crust with chicken tibs, red onions, sweetcorn, and a smoky BBQ reduction.",
    ingredients: ["Chicken Tibs", "Mozzarella", "BBQ Sauce", "Red Onions", "Sweetcorn"],
  },
  {
    id: "d11",
    name: "Triple Layered Spris Juice",
    category: "drinks",
    price: 160,
    image: "https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=400&h=280&fit=crop",
    description:
      "The beloved Addis street-side juice — thick unmixed layers of avocado, mango, and papaya with Vimto.",
    ingredients: ["Avocado", "Mango", "Papaya", "Lime", "Vimto Syrup"],
  },
  {
    id: "d12",
    name: "Traditional Jebena Buna",
    category: "drinks",
    price: 90,
    image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400&h=280&fit=crop",
    description:
      "Freshly roasted Yirgacheffe beans brewed in a clay jebena, served with tena'adam and popcorn.",
    ingredients: ["Yirgacheffe Beans", "Tena'adam", "Spring Water", "Popcorn"],
  },
];

export const CATEGORIES = [
  { id: "all",       label: "All Dishes"  },
  { id: "ethiopian", label: "🍛 Ethiopian" },
  { id: "burgers",   label: "🍔 Burgers"  },
  { id: "pizza",     label: "🍕 Pizza"    },
  { id: "drinks",    label: "🥤 Drinks"   },
];
