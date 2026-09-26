"use server";

import { revalidatePath } from "next/cache";
import { orderSchema } from "@/lib/schema";

// Simulated server auth check
async function getSessionUser() {
  return { id: "user_addis_1", name: "Yenenesh" };
}

export async function placeOrder(prevState, formData) {
  const rawData = {
    customerName: formData.get("customerName"),
    email: formData.get("email"),
    address: formData.get("address"),
    items: JSON.parse(formData.get("items") || "[]"),
  };

  const validation = orderSchema.safeParse(rawData);

  if (!validation.success) {
    return {
      success: false,
      errors: validation.error.flatten().fieldErrors,
    };
  }

  // Simulated DB insert
  revalidatePath("/orders");

  return {
    success: true,
    errors: null,
    orderId: `ord_${Date.now()}`,
  };
}

export async function cancelOrder(orderId) {
  const user = await getSessionUser();

  if (!user) {
    throw new Error("401: Unauthorized");
  }

  // Mock lookup to verify owner
  const mockExistingOrder = {
    id: orderId,
    ownerId: "user_addis_1",
    status: "pending",
  };

  if (mockExistingOrder.ownerId !== user.id) {
    throw new Error("403: Forbidden - Cannot cancel another user's order");
  }

  // Simulated DB update
  revalidatePath("/orders");
  return { success: true };
}