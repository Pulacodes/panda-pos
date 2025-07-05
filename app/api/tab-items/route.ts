import { db } from '@/lib/db';
import { tabItems, users, shifts } from '@/drizzle/schema';
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { eq, and } from 'drizzle-orm';

export async function POST(req: Request) {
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
      return NextResponse.json({ error: 'No active shift found. Please start a shift before adding items to orders.' }, { status: 403 });
    }

    const { tabId,name, productId, quantity } = await req.json();

    const [newItem] = await db.insert(tabItems).values({
      tabId,
      name,
      productId,
      quantity,
      createdAt: new Date(),
    }).returning();

    return NextResponse.json(newItem);
  } catch (error) {
    console.error('Error adding item to tab:', error);
    return NextResponse.json({ error: 'Failed to add item to tab' }, { status: 500 });
  }
}
