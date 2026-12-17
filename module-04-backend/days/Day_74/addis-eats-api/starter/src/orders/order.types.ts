export type Area = 'Bole' | 'Kirkos' | 'Yeka' | 'Arada';

export const ORDER_STATUSES = [
  'pending',
  'preparing',
  'out-for-delivery',
  'delivered',
  'cancelled',
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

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
  priceSantim: number;
};

export type Order = {
  id: number;
  customerId: string;
  courierId?: string;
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
