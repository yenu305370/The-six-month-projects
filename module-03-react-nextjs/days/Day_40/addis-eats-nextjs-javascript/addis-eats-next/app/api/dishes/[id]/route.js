import { NextResponse } from "next/server";
import { getDishById } from "../../../../lib/data";

export async function GET(_request, context) {
  try {
    const { id } = await context.params;
    const dish = getDishById(id);

    if (!dish) {
      return NextResponse.json(
        { error: `Dish with ID ${id} was not found.` },
        { status: 404 }
      );
    }

    const payload = {
      id: dish.id,
      name: dish.name,
      category: dish.category,
      price: dish.price,
      currency: "ETB",
      image: typeof dish.image === "object" ? dish.image.src : dish.image,
      description: dish.description,
      isSpecial: Boolean(dish.isSpecial),
    };

    return NextResponse.json(payload, { status: 200 });
  } catch (error) {
    console.error("Error retrieving dish ID:", error);
    return NextResponse.json(
      { error: "Internal Server Error: Unable to retrieve dish details." },
      { status: 500 }
    );
  }
}