export type Area = "Bole" | "Kirkos" | "Yeka" | "Arada";

export type OrderStatus =
  | "pending"
  | "preparing"
  | "out-for-delivery"
  | "delivered"
  | "cancelled";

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
};
