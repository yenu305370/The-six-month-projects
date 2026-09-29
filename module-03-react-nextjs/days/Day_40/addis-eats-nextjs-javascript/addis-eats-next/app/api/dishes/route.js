import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { getOrders, addOrder } from "../../../lib/data";

export async function GET() {
  return NextResponse.json({ success: true, data: getOrders() });
}

export async function POST(request) {
  try {
    const body = await request.json();

    const uniqueSuffix = randomUUID().slice(0, 8).toUpperCase();

    const orderPayload = {
      id: `ORD-${uniqueSuffix}`,
      customerName: body.customerName,
      phone: body.phone,
      orderType: body.orderType,
      address: body.address || "",
      pickupTime: body.pickupTime || "",
      instructions: body.instructions || "",
      items: body.items,
      subtotal: body.subtotal,
      deliveryFee: body.deliveryFee,
      totalAmount: body.totalAmount,
      status: "Pending",
      createdAt: new Date().toISOString(),
    };

    const newOrder = addOrder(orderPayload);
    return NextResponse.json({ success: true, data: newOrder }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false, message: error.message }, { status: 400 });
  }
}