import { db } from "@/lib/db";
import { products, stockUpdates, users } from "@/drizzle/schema";
import { NextResponse } from "next/server";
import { eq ,sql} from "drizzle-orm";
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const { productId, quantity, reason } = await req.json();
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const [user] = await db.select().from(users).where(eq(users.email, session.user.email));

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Start a transaction
    const result = await db.transaction(async (tx) => {
      // Update the product's current stock
      const [updatedProduct] = await tx
        .update(products)
        .set({
          currentStock: sql`${products.currentStock} + ${quantity}`,
          updatedAt: new Date()
        })
        
        .where(eq(products.id, productId))
        .returning();

      // Create a stock update record
      await tx.insert(stockUpdates).values({
        userId: user.id,
        productId,
        quantity,
        reason,
        createdAt: new Date()
      });

      return updatedProduct;
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error('Failed to update stock:', error);
    return NextResponse.json(
      { error: "Failed to update stock" },
      { status: 500 }
    );
  }
} 