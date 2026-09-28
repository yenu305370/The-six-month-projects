import { NextResponse } from "next/navigation";
import { orders } from "../../../lib/data";
import { validateOrder } from "../../../lib/validation";

export async function POST(request) {
 let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON format" }, { status: 400 });
  }

  const validation = validateOrder(body);

  if (!validation.valid) {
    return NextResponse.json(
      { error: "Validation Failed", fieldErrors: validation.errors },
      { status: 422 }
    );
  }

  const order = {
    id: `ORD-${Date.now()}`,
    name: body.name,
    phone: body.phone,
    items: body.items,
    createdAt: new Date().toISOString(),
  };

  orders.push(order);

  return NextResponse.json(order, { status: 201 });
}