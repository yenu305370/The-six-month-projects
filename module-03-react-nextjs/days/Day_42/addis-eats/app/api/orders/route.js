import { NextResponse } from 'next/server';

const sampleOrders = [
  {
    id: 'ord_101',
    customerName: 'Abebe',
    phone: '0911223344',
    deliveryAddress: 'Addis Ababa',
    items: [{ id: '1', name: 'Doro Wat', quantity: 2, price: 450 }],
    totalAmount: 900,
    paymentMethod: 'cash_on_delivery',
    paymentStatus: 'unpaid',
    status: 'pending',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'ord_102',
    customerName: 'Selam',
    phone: '0911223345',
    deliveryAddress: 'Bole',
    items: [{ id: '2', name: 'Special Tibs', quantity: 1, price: 500 }],
    totalAmount: 500,
    paymentMethod: 'mobile_money',
    paymentStatus: 'paid',
    status: 'preparing',
    createdAt: new Date().toISOString(),
  },
];

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');

    const filteredOrders = status
      ? sampleOrders.filter((order) => order.status === status)
      : sampleOrders;

    return NextResponse.json({ success: true, orders: filteredOrders }, { status: 200 });
  } catch (error) {
    console.error('Error fetching orders:', error);
    return NextResponse.json(
      { success: false, error: 'Could not fetch orders.' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { customerName, phone, deliveryAddress, items, paymentMethod } = body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Order must include at least one item.' },
        { status: 400 }
      );
    }

    if (!customerName || !phone) {
      return NextResponse.json(
        { success: false, error: 'Customer name and phone number are required.' },
        { status: 400 }
      );
    }

    let calculatedTotal = 0;
    for (const item of items) {
      if (!item.quantity || item.quantity <= 0) {
        return NextResponse.json(
          { success: false, error: 'Invalid item quantity.' },
          { status: 400 }
        );
      }
      calculatedTotal += Number(item.price || 0) * item.quantity;
    }

    const newOrder = {
      id: `ord_${Date.now()}`,
      customerName,
      phone,
      deliveryAddress: deliveryAddress || '',
      items,
      totalAmount: calculatedTotal,
      paymentMethod: paymentMethod || 'cash_on_delivery',
      paymentStatus: 'unpaid',
      status: 'received',
      createdAt: new Date().toISOString(),
    };

    sampleOrders.unshift(newOrder);

    return NextResponse.json(
      {
        success: true,
        message: 'Order placed successfully.',
        order: newOrder,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating order:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to process order.' },
      { status: 500 }
    );
  }
}
