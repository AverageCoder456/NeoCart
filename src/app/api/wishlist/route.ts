import { NextRequest, NextResponse } from 'next/server';
import { getWishlist, toggleWishlist, getProductById } from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';

// GET wishlist details for the current user
export async function GET(req: NextRequest) {
  try {
    const payload = getUserFromRequest(req);
    if (!payload) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const productIds = await getWishlist(payload.userId);
    
    // Resolve product details for each ID
    const products = [];
    for (const pid of productIds) {
      const prod = await getProductById(pid);
      if (prod) products.push(prod);
    }

    return NextResponse.json({ wishlist: products });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}

// POST toggle item in wishlist
export async function POST(req: NextRequest) {
  try {
    const payload = getUserFromRequest(req);
    if (!payload) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const { productId } = await req.json();
    if (!productId) {
      return NextResponse.json({ error: 'ProductId is required' }, { status: 400 });
    }

    const currentWishlist = await toggleWishlist(payload.userId, productId);
    
    return NextResponse.json({
      message: 'Wishlist updated successfully',
      wishlist: currentWishlist
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}
