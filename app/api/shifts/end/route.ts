import { db } from '@/lib/db';
import { shifts, users } from '@/drizzle/schema';
import { NextResponse } from 'next/server';
import { authOptions } from '@/lib/auth';
import { getServerSession } from 'next-auth/next';
import { eq, and } from 'drizzle-orm';

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const sessionUserId = session.user.id;
  const { userId } = await req.json();

  // Fetch the role of the signed-in user from the database
  const userResult = await db
    .select({ role: users.role })
    .from(users)
    .where(eq(users.id, sessionUserId))
    .limit(1);

  const userRole = userResult[0]?.role;

  if (userRole?.toLowerCase() !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  // End the active shift for the provided user ID
  const updatedShift = await db
    .update(shifts)
    .set({
      status: 'inactive',
      end_time: new Date()
    })
    .where(and(
      eq(shifts.user_id, userId),
      eq(shifts.status, 'active')
    ))
    .returning();

  if (updatedShift.length === 0) {
    return NextResponse.json({ error: 'No active shift found' }, { status: 404 });
  }

  return NextResponse.json(updatedShift[0]);
}
