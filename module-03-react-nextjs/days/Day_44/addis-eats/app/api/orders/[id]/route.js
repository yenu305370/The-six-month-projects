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

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const order = sampleOrders.find((item) => item.id === id);

    if (!order) {
      return NextResponse.json(
        { success: false, error: 'Order not found.' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, order }, { status: 200 });
  } catch (error) {
    console.error('Error fetching order by id:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to retrieve order.' },
      { status: 500 }
    );
  }
}

export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const orderIndex = sampleOrders.findIndex((item) => item.id === id);

    if (orderIndex === -1) {
      return NextResponse.json(
        { success: false, error: 'Order not found.' },
        { status: 404 }
      );
    }

    const updatedOrder = {
      ...sampleOrders[orderIndex],
      ...body,
      updatedAt: new Date().toISOString(),
    };

    sampleOrders[orderIndex] = updatedOrder;

    return NextResponse.json(
      { success: true, message: 'Order updated successfully.', order: updatedOrder },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error updating order:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update order.' },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    const orderIndex = sampleOrders.findIndex((item) => item.id === id);

    if (orderIndex === -1) {
      return NextResponse.json(
        { success: false, error: 'Order not found.' },
        { status: 404 }
      );
    }

    const [deletedOrder] = sampleOrders.splice(orderIndex, 1);

    return NextResponse.json(
      { success: true, message: 'Order deleted successfully.', order: deletedOrder },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error deleting order:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete order.' },
      { status: 500 }
    );
  }
}