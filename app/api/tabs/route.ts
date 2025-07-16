import { db } from '@/lib/db';
import { tabs, users, shifts } from '@/drizzle/schema';
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth'; // adjust path if needed
import { eq, and } from 'drizzle-orm';
import { sql } from 'drizzle-orm';

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { name, type = 'normal' } = await req.json();
    // Lookup userId from users table by email
    const [user] = await db.select().from(users).where(eq(users.email, session.user.email));

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Only admin can create 'riders' tabs
    if (type === 'riders' && user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden: Only admin can create Riders tabs' }, { status: 403 });
    }

    // Riders tab: only one per name per day
    if (type === 'riders') {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(today.getDate() + 1);
      const existing = await db.select().from(tabs)
        .where(and(
          eq(tabs.type, 'riders'),
          eq(tabs.name, name),
          eq(tabs.status, 'open'),
          sql`${tabs.createdAt} >= ${today.toISOString()} AND ${tabs.createdAt} < ${tomorrow.toISOString()}`
        ));
      if (existing.length > 0) {
        return NextResponse.json({ error: 'A Riders tab with this name already exists for today.' }, { status: 409 });
      }
    }

    // Check if user has an active shift (skip for riders tabs)
    if (type !== 'riders') {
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
    }

    const [newTab] = await db.insert(tabs).values({
      userId: user.id,
      name,
      status: 'open',
      type,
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

    let openTabs;
    if (user.role === 'admin') {
      // Admin can see all tabs
      openTabs = await db.select().from(tabs);
    } else {
      // Non-admin: only their own tabs
      openTabs = await db
        .select()
        .from(tabs)
        .where(eq(tabs.userId, user.id));
    }

    return NextResponse.json(openTabs);
  } catch (error) {
    console.error('Error fetching open tabs:', error);
    return NextResponse.json({ error: 'Failed to fetch open tabs' }, { status: 500 });
  }
}

