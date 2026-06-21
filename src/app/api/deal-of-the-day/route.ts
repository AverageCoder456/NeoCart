import { NextResponse } from 'next/server';
import { getDealOfTheDay } from '@/lib/db';

export async function GET() {
  try {
    const deal = await getDealOfTheDay();
    if (!deal) {
      return NextResponse.json({ error: 'No deals available' }, { status: 404 });
    }
    return NextResponse.json(deal);
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}
