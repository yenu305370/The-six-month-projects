import { z } from "zod";

export const orderSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters.")
    .max(80, "Name is too long."),

  phone: z
    .string()
    .trim()
    .regex(
      /^(09\d{8}|\+2519\d{8})$/,
      "Enter a valid Ethiopian phone number."
    ),

  address: z
    .string()
    .trim()
    .min(5, "Address must be at least 5 characters.")
    .max(200, "Address is too long."),

  notes: z
    .string()
    .trim()
    .max(300, "Notes are too long.")
    .optional(),
});
