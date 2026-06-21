import { NextRequest, NextResponse } from 'next/server';
import { getOrders, getOrdersByUser, createOrder } from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';

// GET orders (List all for admin, list user-specific for customers)
export async function GET(req: NextRequest) {
  try {
    const payload = getUserFromRequest(req);
    if (!payload) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    if (payload.role === 'admin') {
      const orders = await getOrders();
      return NextResponse.json(orders);
    } else {
      const orders = await getOrdersByUser(payload.userId);
      return NextResponse.json(orders);
    }
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}

// POST create order
export async function POST(req: NextRequest) {
  try {
    const payload = getUserFromRequest(req);
    if (!payload) {
      return NextResponse.json({ error: 'Authentication required to place an order' }, { status: 401 });
    }

    const body = await req.json();
    const { items, shippingAddress, paymentMethod, couponCode } = body;

    if (!items || !items.length || !shippingAddress || !paymentMethod) {
      return NextResponse.json({ error: 'Missing required order details' }, { status: 400 });
    }

    // items should be [{ id: string, quantity: number }]
    const order = await createOrder(
      payload.userId,
      items,
      shippingAddress,
      paymentMethod,
      couponCode
    );

    return NextResponse.json({
      message: 'Order created successfully',
      order
    }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}
