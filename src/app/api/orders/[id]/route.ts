import { NextRequest, NextResponse } from 'next/server';
import { updateOrderStatus } from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';

interface RouteParams {
  params: Promise<{ id: string }>;
}

// PUT update order status (Admin Only)
export async function PUT(req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const payload = getUserFromRequest(req);
    if (!payload || payload.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized. Admin access required.' }, { status: 403 });
    }

    const { status } = await req.json();
    if (!status) {
      return NextResponse.json({ error: 'Status is required' }, { status: 400 });
    }

    const validStatuses = ['Pending', 'Processing', 'Shipped', 'Delivered'];
    if (!validStatuses.includes(status)) {
      return NextResponse.json({ error: 'Invalid order status value' }, { status: 400 });
    }

    const updatedOrder = await updateOrderStatus(id, status);
    return NextResponse.json({
      message: `Order status updated to ${status}`,
      order: updatedOrder
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}
