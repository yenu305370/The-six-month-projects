export type Area = "Bole" | "Kirkos" | "Yeka" | "Arada";

export type OrderStatus =
  | "pending"
  | "preparing"
  | "out-for-delivery"
  | "delivered"
  | "cancelled";

export type PaymentMethod = 'cash' | 'telebirr';

export type OrderLine = {
  dishId: number;
  quantity: number;
  dish: {
    name: string;
    priceSantim: number;
  };
  totalSantim: number;
};

export type Dish = {
  name: string;
  price: number;
};

export type Order = {
  id: number;
  name: string;
  phone?: string;
  dish: Dish;
  area: Area;
  totalSantim: number;
  status: OrderStatus;
  restaurantId?: number;
  lines?: OrderLine[];
  paymentMethod?: PaymentMethod;
};
