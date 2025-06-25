//app/api/tabs/[tabId]/items/route.ts
import { db } from '@/lib/db';
import { tabItems, products } from '@/drizzle/schema';
import { eq, sql } from 'drizzle-orm';
import { NextResponse, NextRequest } from 'next/server';

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const parts = url.pathname.split('/');
  const tabId = parts[parts.length - 2]; // Get the second-to-last segment

  try {
    const items = await db.select({
        tabItemId: tabItems.id,
        productId: products.id,
        productName: products.name,
        quantity: tabItems.quantity,
        retailPrice: products.retailPrice,
        total: sql`${products.retailPrice} * ${tabItems.quantity}`,
      })
      .from(tabItems)
      .leftJoin(products, eq(tabItems.productId, products.id))
      .where(eq(tabItems.tabId, tabId));

    return NextResponse.json(items);
  } catch (error) {
    console.error('Error fetching tab items:', error);
    return NextResponse.json({ error: 'Failed to fetch tab items' }, { status: 500 });
  }
}
