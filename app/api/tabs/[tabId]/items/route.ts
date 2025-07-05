//app/api/tabs/[tabId]/items/route.ts
import { db } from '@/lib/db';
import { tabItems, products, users, shifts } from '@/drizzle/schema';
import { eq, sql, and } from 'drizzle-orm';
import { NextResponse, NextRequest } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const parts = url.pathname.split('/');
  const tabId = parts[parts.length - 2]; // Get the second-to-last segment

  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const [user] = await db.select().from(users).where(eq(users.email, session.user.email));
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Check if user has an active shift
    const activeShift = await db
      .select()
      .from(shifts)
      .where(and(
        eq(shifts.user_id, user.id),
        eq(shifts.status, 'active')
      ))
      .then(rows => rows[0]);

    if (!activeShift) {
      return NextResponse.json({ error: 'No active shift found. Please start a shift before accessing orders.' }, { status: 403 });
    }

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
