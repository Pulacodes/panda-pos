import { db } from '@/lib/db'
import { shifts } from '@/drizzle/schema';
import { NextResponse } from 'next/server';
import { authOptions } from '@/lib/auth'
import { getServerSession } from 'next-auth/next';
import { eq, and } from 'drizzle-orm';

export async function GET() {
  const session = await getServerSession(authOptions)
  const userId = session?.user.id;

  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Check if a shift is active
  const activeShift = await db
    .select()
    .from(shifts)
    .where(and(
      eq(shifts.user_id, userId),
      eq(shifts.status, 'active')
    ))
    .then(rows => rows[0]);

  return NextResponse.json({ 
    hasActiveShift: !!activeShift,
    shift: activeShift || null
  });
} 