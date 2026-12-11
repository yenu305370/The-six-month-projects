export type Dish = {
  id: number;
  restaurantId: number;
  name: string;
  priceSantim: number;
};

export type NewDish = Omit<Dish, 'id'>;
