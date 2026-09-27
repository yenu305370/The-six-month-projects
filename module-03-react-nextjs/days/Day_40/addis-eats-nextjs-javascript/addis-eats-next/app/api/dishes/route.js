import { getDish } from "@/lib/data";

export async function GET(request) {
  const { searchParams } = new URL(request.url);

  const id = searchParams.get("id");

  if (!id) {
    return Response.json(
      { error: "Dish id is required." },
      { status: 400 }
    );
  }

  const dish = await getDish(id);

  if (!dish) {
    return Response.json(
      { error: "Dish not found." },
      { status: 404 }
    );
  }

  return Response.json(dish);
}
