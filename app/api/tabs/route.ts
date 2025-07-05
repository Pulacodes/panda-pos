import { db } from '@/lib/db';
import { tabs, users, shifts } from '@/drizzle/schema';
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth'; // adjust path if needed
import { eq, and } from 'drizzle-orm';

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { name } = await req.json();
    // Lookup userId from users table by email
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
      return NextResponse.json({ error: 'No active shift found. Please start a shift before creating tabs.' }, { status: 403 });
    }

    const [newTab] = await db.insert(tabs).values({
      userId: user.id,
      name,
      status: 'open',
      createdAt: new Date(),
      updatedAt: new Date(),
    }).returning();

    return NextResponse.json(newTab);
  } catch (error) {
    console.error('Error creating tab:', error);
    return NextResponse.json({ error: 'Failed to create tab' }, { status: 500 });
  }
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const [user] = await db.select().from(users).where(eq(users.email, session.user.email));
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const openTabs = await db
      .select()
      .from(tabs)
      .where(eq(tabs.userId, user.id));

    return NextResponse.json(openTabs);
  } catch (error) {
    console.error('Error fetching open tabs:', error);
    return NextResponse.json({ error: 'Failed to fetch open tabs' }, { status: 500 });
  }
}

