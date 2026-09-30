import { z } from "zod";

/* =========================================================
   POSITIVE NUMBER
========================================================= */

const positiveNumber = (message) =>
  z
    .number()
    .refine(
      (value) => value > 0,
      {
        message,
      }
    );


/* =========================================================
   POSITIVE INTEGER
========================================================= */

const positiveInteger = (message) =>
  z
    .number()
    .int()
    .refine(
      (value) => value > 0,
      {
        message,
      }
    );


/* =========================================================
   DISH
========================================================= */

export const dishSchema = z.object({
  id: z.union([
    z
      .string()
      .min(1),

    positiveInteger(
      "Dish ID must be a positive integer."
    ),
  ]),

  name: z
    .string()
    .trim()
    .min(
      2,
      "Dish name must contain at least 2 characters."
    )
    .max(
      100,
      "Dish name is too long."
    ),

  description: z
    .string()
    .trim()
    .min(
      10,
      "Dish description is too short."
    )
    .max(
      500,
      "Dish description is too long."
    ),

  price: positiveNumber(
    "Price must be greater than zero."
  ),

  category: z
    .string()
    .trim()
    .min(
      2,
      "Category is required."
    )
    .max(
      50,
      "Category is too long."
    ),

  image: z
    .string()
    .trim()
    .min(
      1,
      "Image path is required."
    ),

  isSpecial: z
    .boolean()
    .default(false),
});


/* =========================================================
   DISHES
========================================================= */

export const dishesSchema = z
  .array(dishSchema)
  .min(
    1,
    "At least one dish is required."
  );


/* =========================================================
   ORDER ITEM
========================================================= */

export const orderItemSchema = z.object({
  dishId: z.union([
    z
      .string()
      .min(1),

    positiveInteger(
      "Dish ID must be a positive integer."
    ),
  ]),

  name: z
    .string()
    .trim()
    .min(1),

  price: positiveNumber(
    "Price must be greater than zero."
  ),

  quantity: z
    .number()
    .int()
    .min(
      1,
      "Quantity must be at least 1."
    )
    .max(
      50,
      "Quantity cannot exceed 50."
    ),
});


/* =========================================================
   ORDER
========================================================= */

export const orderSchema = z.object({
  id: z
    .string()
    .min(1),

  customerName: z
    .string()
    .trim()
    .min(
      2,
      "Name must contain at least 2 characters."
    )
    .max(
      100,
      "Name is too long."
    ),

  phone: z
    .string()
    .trim()
    .min(
      7,
      "Please enter a valid phone number."
    )
    .max(
      20,
      "Phone number is too long."
    ),

  address: z
    .string()
    .trim()
    .min(
      5,
      "Address is required."
    )
    .max(
      300,
      "Address is too long."
    ),

  items: z
    .array(orderItemSchema)
    .min(
      1,
      "Order must contain at least one item."
    ),

  total: positiveNumber(
    "Order total must be greater than zero."
  ),

  status: z.enum([
    "pending",
    "confirmed",
    "preparing",
    "delivered",
    "cancelled",
  ]),

  createdAt: z
    .string()
    .min(1),
});


/* =========================================================
   VALIDATION HELPERS
========================================================= */

export function validateDish(dish) {
  return dishSchema.safeParse(dish);
}

export function validateDishes(data) {
  return dishesSchema.safeParse(data);
}

export function validateOrder(order) {
  return orderSchema.safeParse(order);
}