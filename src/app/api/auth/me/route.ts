import { NextRequest, NextResponse } from 'next/server';
import { getUserFromRequest } from '@/lib/auth';
import { getUserById } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const payload = getUserFromRequest(req);
    if (!payload) {
      return NextResponse.json({ user: null }, { status: 200 });
    }

    const user = await getUserById(payload.userId);
    if (!user || !user.isActive) {
      // Clear token if user is no longer valid or active
      const response = NextResponse.json({ user: null }, { status: 200 });
      response.cookies.set('token', '', { httpOnly: true, expires: new Date(0), path: '/' });
      return response;
    }

    return NextResponse.json({
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
      }
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
