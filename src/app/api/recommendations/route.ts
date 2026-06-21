import { NextRequest, NextResponse } from 'next/server';
import { getRecommendations } from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const payload = getUserFromRequest(req);
    const { searchParams } = req.nextUrl;
    
    // Check for comma-separated list of recently viewed product IDs
    const recentlyViewedParam = searchParams.get('recentlyViewed') || '';
    const recentlyViewedIds = recentlyViewedParam
      ? recentlyViewedParam.split(',').filter(id => id.trim() !== '')
      : [];

    const userId = payload ? payload.userId : 'guest';
    const recommendations = await getRecommendations(userId, recentlyViewedIds);

    return NextResponse.json(recommendations);
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}
