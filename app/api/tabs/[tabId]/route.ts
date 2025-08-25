import { db } from '@/lib/db';
import { tabs, users } from '@/drizzle/schema';
import { eq } from 'drizzle-orm'; 
import { NextResponse, NextRequest } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth'; 

export async function GET(req: NextRequest) { 
    const url = new URL(req.url);
    const parts = url.pathname.split('/'); 
    const tabId = parts[parts.length - 1]; 
    try { const session = await getServerSession(authOptions);
    if (!session?.user?.email) { 
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 }); }
        const [user] = await db.select().from(users).where(eq(users.email, session.user.email)); 
        if (!user) { return NextResponse.json({ error: 'User not found' }, { status: 404 }); } 
        const [tab] = await db.select().from(tabs).where(eq(tabs.id, tabId));
        if (!tab) { return NextResponse.json({ error: 'Tab not found' }, { status: 404 }); } 
        // Only admin or tab owner can access 
        if (user.role !== 'admin' && tab.userId !== user.id) 
        { return NextResponse.json({ error: 'Forbidden' }, { status: 403 }); } 
        return NextResponse.json(tab); }
        catch (error) { console.error('Error fetching tab:', error); 
        return NextResponse.json({ error: 'Failed to fetch tab' }, { status: 500 });
        } 
    
}
