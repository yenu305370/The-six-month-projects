import { orderSchema } from "@/lib/validation";

export async function POST(request) {
  try {
    const body = await request.json();

    const result = orderSchema.safeParse(body);

    if (!result.success) {
      return Response.json(
        {
          error: "Validation failed.",
          fieldErrors:
            result.error.flatten().fieldErrors,
        },
        { status: 422 }
      );
    }

    // In a real project, save the order here.

    return Response.json(
      {
        success: true,
        message: "Order accepted.",
        order: result.data,
      },
      { status: 201 }
    );
  } catch {
    return Response.json(
      {
        error: "Invalid JSON request.",
      },
      { status: 400 }
    );
  }
}
