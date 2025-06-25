import { db } from '@/lib/db';
import { tabs } from '@/drizzle/schema';
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { or, eq } from 'drizzle-orm';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    // Fetch all closed tabs (status = 'paid' or 'cancelled')
    const closedTabs = await db
      .select()
      .from(tabs)
      .where(or(eq(tabs.status, 'paid'), eq(tabs.status, 'cancelled')));
    return NextResponse.json(closedTabs);
  } catch (error) {
    console.error('Error fetching closed tabs:', error);
    return NextResponse.json({ error: 'Failed to fetch closed tabs' }, { status: 500 });
  }
} 