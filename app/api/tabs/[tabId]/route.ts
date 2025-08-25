import { db } from '@/lib/db';
import { tabs, users } from '@/drizzle/schema';
import { eq, and } from 'drizzle-orm';
import { NextResponse, NextRequest } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function POST(_req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const [user] = await db.select().from(users).where(eq(users.email, session.user.email));
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // ✅ Check if rider already has an active tab
    const [activeTab] = await db
      .select()
      .from(tabs)
      .where(
        and(
          eq(tabs.userId, user.id),
          eq(tabs.status, 'open') // only consider open tabs
        )
      );

    if (activeTab) {
      // return existing open tab
      return NextResponse.json(activeTab);
    }

    // Otherwise create a new open tab
    const [newTab] = await db
      .insert(tabs)
      .values({
        userId: user.id,
        status: 'open',
        createdAt: new Date(),
      })
      .returning();

    return NextResponse.json(newTab);
  } catch (error) {
    console.error('Error creating tab:', error);
    return NextResponse.json({ error: 'Failed to create tab' }, { status: 500 });
  }
}
