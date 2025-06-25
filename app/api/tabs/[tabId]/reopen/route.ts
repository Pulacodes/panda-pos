import { db } from '@/lib/db';
import { tabs, users } from '@/drizzle/schema';
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

export async function POST(req: Request, { params }: { params: { tabId: string } }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const { adminPassword } = await req.json();
    if (!adminPassword) {
      return NextResponse.json({ error: 'Admin password required' }, { status: 400 });
    }
    // Find an admin user
    const adminUser = await db.select().from(users).where(eq(users.role, 'admin')).limit(1);
    if (!adminUser[0]) {
      return NextResponse.json({ error: 'No admin user found' }, { status: 403 });
    }
    // Check password
    const passwordMatch = await bcrypt.compare(adminPassword, adminUser[0].password);
    if (!passwordMatch) {
      return NextResponse.json({ error: 'Invalid admin password' }, { status: 403 });
    }
    // Update tab status to 'open'
    const updated = await db.update(tabs).set({ status: 'open' }).where(eq(tabs.id, params.tabId)).returning();
    if (!updated[0]) {
      return NextResponse.json({ error: 'Tab not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, tab: updated[0] });
  } catch (error) {
    console.error('Error reopening tab:', error);
    return NextResponse.json({ error: 'Failed to reopen tab' }, { status: 500 });
  }
} 