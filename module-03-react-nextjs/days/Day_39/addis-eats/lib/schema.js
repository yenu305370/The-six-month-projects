import { z } from "zod";

export const orderSchema = z.object({
  customerName: z.string().min(2, { message: "Name must be at least 2 characters" }),
  email: z.string().email({ message: "Invalid email address" }),
  address: z.string().min(5, { message: "Delivery address is required" }),
  items: z
    .array(
      z.object({
        dishId: z.string().min(1, { message: "Dish ID is required" }),
        quantity: z.number().int().positive({ message: "Quantity must be greater than 0" }),
      })
    )
    .min(1, { message: "Order must contain at least one item" }),
});