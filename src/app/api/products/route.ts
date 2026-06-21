import { NextRequest, NextResponse } from 'next/server';
import { getProducts, createProduct } from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';

// GET all products with filtering, search, pagination, and sorting
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl;
    const search = searchParams.get('search') || undefined;
    const category = searchParams.get('category') || undefined;
    
    const minPriceParam = searchParams.get('minPrice');
    const minPrice = minPriceParam ? parseFloat(minPriceParam) : undefined;
    
    const maxPriceParam = searchParams.get('maxPrice');
    const maxPrice = maxPriceParam ? parseFloat(maxPriceParam) : undefined;
    
    const sortBy = searchParams.get('sortBy') || undefined;
    
    const pageParam = searchParams.get('page');
    const page = pageParam ? parseInt(pageParam) : 1;
    
    const limitParam = searchParams.get('limit');
    const limit = limitParam ? parseInt(limitParam) : 8;

    const result = await getProducts({
      search,
      category,
      minPrice,
      maxPrice,
      sortBy,
      page,
      limit
    });

    return NextResponse.json(result);
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Failed to fetch products' },
      { status: 500 }
    );
  }
}

// POST create product (Admin Only)
export async function POST(req: NextRequest) {
  try {
    const payload = getUserFromRequest(req);
    if (!payload || payload.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized. Admin access required.' }, { status: 403 });
    }

    const body = await req.json();
    const { name, description, price, category, imageUrl, stock, discountPrice, isDealOfTheDay } = body;

    if (!name || !description || !price || !category || !imageUrl || stock === undefined) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    }

    const product = await createProduct({
      name,
      description,
      price: parseFloat(price),
      discountPrice: discountPrice ? parseFloat(discountPrice) : undefined,
      category,
      imageUrl,
      stock: parseInt(stock),
      isDealOfTheDay: !!isDealOfTheDay
    });

    return NextResponse.json(product, { status: 201 });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
