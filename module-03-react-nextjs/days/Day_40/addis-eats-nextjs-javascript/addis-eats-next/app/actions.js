"use server";

import { orders } from "../lib/data";
import { validateOrder } from "../lib/validation";

export async function placeOrder(prevState, formData) {
  const name = formData.get("name");
  const phone = formData.get("phone");
  const rawItems = formData.get("items");

  let items = [];
  try {
    items = JSON.parse(rawItems || "[]");
  } catch {
    items = [];
  }

  const payload = { name, phone, items };
  const validation = validateOrder(payload);

  if (!validation.valid) {
    return {
      success: false,
      fieldErrors: validation.errors,
    };
  }

  const newOrder = {
    id: `ORD-${Date.now()}`,
    name,
    phone,
    items,
    createdAt: new Date().toISOString(),
  };

  orders.push(newOrder);

  return {
    success: true,
    orderId: newOrder.id,
    fieldErrors: {},
  };
}