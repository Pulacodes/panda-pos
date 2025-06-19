import { db } from '@/lib/db';
import { tabItems } from '@/drizzle/schema';
import { eq } from 'drizzle-orm';
import { NextResponse, NextRequest } from 'next/server';

export async function DELETE(req: NextRequest) {
  const url = new URL(req.url);
  const parts = url.pathname.split('/');
  const tabItemId = parts[parts.length - 1];
  try {
    const [deletedItem] = await db
      .delete(tabItems)
      .where(eq(tabItems.id, tabItemId))
      .returning();

    if (!deletedItem) {
      return NextResponse.json(
        { error: 'Tab item not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(deletedItem);
  } catch (error) {
    console.error('Error deleting tab item:', error);
    return NextResponse.json(
      { error: 'Failed to delete tab item' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  const url = new URL(req.url);
  const parts = url.pathname.split('/');
  const tabItemId = parts[parts.length - 1];
  try {
    const { quantity } = await req.json();

    if (typeof quantity !== 'number' || quantity < 0) {
      return NextResponse.json(
        { error: 'Invalid quantity' },
        { status: 400 }
      );
    }

    const [updatedItem] = await db
      .update(tabItems)
      .set({
        quantity
      })
      .where(eq(tabItems.id, tabItemId))
      .returning();

    if (!updatedItem) {
      return NextResponse.json(
        { error: 'Tab item not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(updatedItem);
  } catch (error) {
    console.error('Error updating tab item:', error);
    return NextResponse.json(
      { error: 'Failed to update tab item' },
      { status: 500 }
    );
  }
} 