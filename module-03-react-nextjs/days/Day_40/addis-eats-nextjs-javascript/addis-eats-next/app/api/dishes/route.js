import { NextResponse } from "next/server";
import { MENU_ITEMS } from "../../../lib/data";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");

    // Standardize dish structure with image URL and detailed description
    const responsePayload = MENU_ITEMS.map((dish) => ({
      id: dish.id,
      name: dish.name,
      category: dish.category,
      price: dish.price,
      currency: "ETB",
      image: typeof dish.image === "object" ? dish.image.src : dish.image,
      description: dish.description,
      isSpecial: Boolean(dish.isSpecial),
    }));

    if (category && category.toLowerCase() !== "all") {
      const filtered = responsePayload.filter(
        (dish) => dish.category.toLowerCase() === category.toLowerCase()
      );
      return NextResponse.json(filtered, { status: 200 });
    }

    return NextResponse.json(responsePayload, { status: 200 });
  } catch (error) {
    console.error("Error generating dishes response:", error);
    return NextResponse.json(
      { error: "Internal Server Error: Unable to fetch menu dishes." },
      { status: 500 }
    );
  }
}