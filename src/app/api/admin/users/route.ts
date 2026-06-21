import { NextRequest, NextResponse } from 'next/server';
import { getUsers, toggleUserStatus } from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';

// GET all users (Admin Only)
export async function GET(req: NextRequest) {
  try {
    const payload = getUserFromRequest(req);
    if (!payload || payload.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized. Admin access required.' }, { status: 403 });
    }

    const users = await getUsers();
    return NextResponse.json(users);
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}

// PUT toggle user active status (Admin Only)
export async function PUT(req: NextRequest) {
  try {
    const payload = getUserFromRequest(req);
    if (!payload || payload.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized. Admin access required.' }, { status: 403 });
    }

    const { userId } = await req.json();
    if (!userId) {
      return NextResponse.json({ error: 'UserId is required' }, { status: 400 });
    }

    // Don't allow admin to deactivate themselves
    if (userId === payload.userId) {
      return NextResponse.json({ error: 'Cannot deactivate your own admin account' }, { status: 400 });
    }

    const updatedUser = await toggleUserStatus(userId);
    return NextResponse.json({
      message: `User status updated successfully`,
      user: updatedUser
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}
