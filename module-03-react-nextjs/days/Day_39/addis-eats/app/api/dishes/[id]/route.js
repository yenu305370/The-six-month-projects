import { NextResponse } from "next/server";

export const dishes = [
  { id: "1", name: "Doro Wat", price: 15.99, description: "Spicy chicken stew served with injera" },
  { id: "2", name: "Shiro Tegabino", price: 12.5, description: "Slow-cooked chickpea stew served bubbling hot" },
  { id: "3", name: "Tibs", price: 17.0, description: "Sautéed beef with onions, garlic, and rosemary" },
];

export async function GET() {
  return NextResponse.json(dishes, { status: 200 });
}