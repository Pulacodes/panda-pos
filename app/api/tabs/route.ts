import { db } from '@/lib/db';
import { tabs, users } from '@/drizzle/schema';
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth'; // adjust path if needed
import { eq } from 'drizzle-orm';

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
    const allTabs = await db.select().from(tabs);
    return NextResponse.json(allTabs);
  } catch (error) {
    console.error('Error fetching tabs:', error);
    return NextResponse.json({ error: 'Failed to fetch tabs' }, { status: 500 });
  }
}
