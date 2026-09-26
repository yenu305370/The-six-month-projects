import { NextResponse } from "next/server";
import { dishes } from "../route";

export async function GET(request, { params }) {
  const { id } = await params;
  const dish = dishes.find((item) => item.id === id);

  if (!dish) {
    return NextResponse.json(
      {
        error: "Not Found",
        message: `No dish found matching id '${id}'`,
      },
      { status: 404 }
    );
  }

  return NextResponse.json(dish, { status: 200 });
}