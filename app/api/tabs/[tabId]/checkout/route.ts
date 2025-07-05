import { db } from '@/lib/db';
import { products, stockUpdates, sales, saleItems, tabs, users, shifts } from '@/drizzle/schema';
import { eq, sql, and } from 'drizzle-orm';
import { NextResponse, NextRequest } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function POST(req: NextRequest) {
  const url = new URL(req.url);
  const parts = url.pathname.split('/');
  const tabId = parts[parts.length - 2];
  try {
    const { cart, totalAmount } = await req.json(); // cart: [{ productId, quantity, name, retailPrice }]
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
      return NextResponse.json({ error: 'No active shift found. Please start a shift before processing orders.' }, { status: 403 });
    }
   
    // Start transaction
    const result = await db.transaction(async (tx) => {
      // 1. Update product stock and insert stock updates
      for (const item of cart) {
       
        // Update product stock
        await tx.update(products)
          .set({ 
            currentStock: sql`${products.currentStock} - ${item.quantity}`,
            updatedAt: new Date()
          })
          .where(eq(products.id, item.productId));
        // Insert stock update
        await tx.insert(stockUpdates).values({
          userId: user.id,
          productId: item.productId,
          quantity: -item.quantity, // negative for sale
          reason: 'Sale',
          createdAt: new Date(),
        });
      }
      // 2. Insert sale
      const [sale] = await tx.insert(sales).values({
        userId: user.id,
        totalAmount,
        createdAt: new Date(),
      }).returning();
      // 3. Insert sale items
      for (const item of cart) {
        await tx.insert(saleItems).values({
          saleId: sale.id,
          productId: item.productId,
          quantity: item.quantity,
          priceEach: item.retailPrice,
          paymentMethod: item.paymentMethod,
        });
      }
      // 4. Set tab status to closed
      await tx.update(tabs).set({ status: 'closed', updatedAt: new Date() }).where(eq(tabs.id, tabId));
      return { saleId: sale.id };
    });
    return NextResponse.json(result);
  } catch (error) {
    console.error('Checkout failed:', error);
    return NextResponse.json({ error: 'Checkout failed' }, { status: 500 });
  }
} 