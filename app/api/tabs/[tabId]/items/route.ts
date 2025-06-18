//app/api/tabs/[tabId]/items/route.ts
import { db } from '@/lib/db';
import { tabItems, products } from '@/drizzle/schema';
import { eq, sql } from 'drizzle-orm';
import { NextResponse } from 'next/server';

export async function GET(
  req: Request,
  { params }: { params: { tabId: string } }
) {
  try {
    const items = await db
      .select({
        tabItemId: tabItems.id,
        productId: products.id,
        productName: products.name,
        quantity: tabItems.quantity,
        retailPrice: products.retailPrice,
        total: sql`${products.retailPrice} * ${tabItems.quantity}`,
      })
      .from(tabItems)
      .leftJoin(products, eq(tabItems.productId, products.id))
      .where(eq(tabItems.tabId, params.tabId));

    return NextResponse.json(items);
  } catch (error) {
    console.error('Error fetching tab items:', error);
    return NextResponse.json({ error: 'Failed to fetch tab items' }, { status: 500 });
  }
}
