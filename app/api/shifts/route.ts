// app/api/shifts/start/route.ts
import { db } from '@/lib/db'
import { shifts, users } from '@/drizzle/schema';
import { NextResponse } from 'next/server';
import { authOptions } from '@/lib/auth'
import { getServerSession } from 'next-auth/next';
import { eq, and } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  const userId = session?.user.id;

  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { adminPassword } = await req.json();

  if (!adminPassword) {
    return NextResponse.json({ error: 'Admin password required' }, { status: 400 });
  }

  // Find an admin user to verify password
  const adminUser = await db.select().from(users).where(eq(users.role, 'admin')).limit(1);
  if (!adminUser[0]) {
    return NextResponse.json({ error: 'No admin user found' }, { status: 403 });
  }

  // Check admin password
  const passwordMatch = await bcrypt.compare(adminPassword, adminUser[0].password);
  if (!passwordMatch) {
    return NextResponse.json({ error: 'Invalid admin password' }, { status: 403 });
  }

  // Check if a shift is already active
  const activeShift = await db
    .select()
    .from(shifts)
    .where(and(
      eq(shifts.user_id, userId),
      eq(shifts.status, 'active')
    ))
    .then(rows => rows[0]);

  if (activeShift) {
    return NextResponse.json({ error: 'Active shift already exists' }, { status: 400 });
  }

  const shift = await db.insert(shifts).values({
    user_id: userId,
    start_time: new Date(),
    status: 'active'
  }).returning();

  return NextResponse.json(shift[0]);
}
