"use server";

import { orderSchema } from "@/lib/validation";

export async function placeOrder(previousState, formData) {
  const values = {
    name: formData.get("name"),
    phone: formData.get("phone"),
    address: formData.get("address"),
    notes: formData.get("notes") || "",
  };

  const result = orderSchema.safeParse(values);

  if (!result.success) {
    return {
      success: false,
      message: "Please correct the errors below.",
      fieldErrors: result.error.flatten().fieldErrors,
    };
  }

  // Demo authorization check.
  // Replace this with your real authentication system.
  const demoUser = {
    id: "user-1",
    name: "Demo Customer",
  };

  if (!demoUser) {
    return {
      success: false,
      message: "You must be logged in to place an order.",
      fieldErrors: {},
    };
  }

  // In a real application, this is where you would
  // insert the order into your database.

  console.log("ORDER CREATED:", {
    customer: demoUser,
    order: result.data,
  });

  return {
    success: true,
    message: "Your order has been placed successfully!",
    fieldErrors: {},
  };
}
