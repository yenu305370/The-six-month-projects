import { NextResponse } from "next/server";
import { orderSchema } from "@/lib/schema";

export async function POST(request) {
  try {
    const body = await request.json();
    const result = orderSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          error: "Unprocessable Entity",
          fieldErrors: result.error.flatten().fieldErrors,
        },
        { status: 422 }
      );
    }

    const newOrder = {
      id: `ord_${Date.now()}`,
      ...result.data,
      status: "received",
      createdAt: new Date().toISOString(),
    };

    return NextResponse.json(newOrder, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Bad Request", message: "Malformed JSON body" },
      { status: 400 }
    );
  }
}