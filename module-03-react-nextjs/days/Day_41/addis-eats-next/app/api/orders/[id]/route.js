// app/api/orders/[id]/route.js
import { NextResponse } from 'next/server';

const statuses = ['Pending', 'Preparing', 'Out for Delivery', 'Delivered'];

export async function GET(request, { params }) {
  const { id } = await params;

  // Cycle statuses dynamically based on timestamp seconds to showcase live polling
  const statusIndex = Math.floor(Date.now() / 5000) % statuses.length;

  const mockOrder = {
    id: id,
    status: statuses[statusIndex],
    customer: 'Yenenesh Shaka',
    updatedAt: new Date().toLocaleTimeString(),
    items: [
      { name: 'Special Tibs', quantity: 2, price: 14.5 },
      { name: 'Doro Wat', quantity: 1, price: 16.0 },
      { name: 'Shiro Tegabino', quantity: 1, price: 11.0 },
    ],
  };

  return NextResponse.json(mockOrder);
}