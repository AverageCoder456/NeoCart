import { NextRequest, NextResponse } from 'next/server';
import { addReview } from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function POST(req: NextRequest, { params }: RouteParams) {
  try {
    const { id: productId } = await params;
    const payload = getUserFromRequest(req);
    if (!payload) {
      return NextResponse.json({ error: 'Authentication required to post a review' }, { status: 401 });
    }

    const { rating, comment } = await req.json();

    if (!rating || !comment) {
      return NextResponse.json({ error: 'Rating and comment are required' }, { status: 400 });
    }

    const numericRating = parseInt(rating);
    if (isNaN(numericRating) || numericRating < 1 || numericRating > 5) {
      return NextResponse.json({ error: 'Rating must be an integer between 1 and 5' }, { status: 400 });
    }

    const updatedProduct = await addReview(
      productId,
      payload.userId,
      payload.username,
      numericRating,
      comment
    );

    return NextResponse.json({
      message: 'Review added successfully',
      product: updatedProduct
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}
