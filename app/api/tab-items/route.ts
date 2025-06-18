import { db } from '@/lib/db';
import { tabItems } from '@/drizzle/schema';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { tabId,name, productId, quantity } = await req.json();

    const [newItem] = await db.insert(tabItems).values({
      tabId,
      name,
      productId,
      quantity,
      createdAt: new Date(),
    }).returning();

    return NextResponse.json(newItem);
  } catch (error) {
    console.error('Error adding item to tab:', error);
    return NextResponse.json({ error: 'Failed to add item to tab' }, { status: 500 });
  }
}
