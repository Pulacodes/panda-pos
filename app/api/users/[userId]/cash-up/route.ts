import { db } from '@/lib/db'
import { sales, saleItems, shifts } from '@/drizzle/schema'
import { NextResponse, NextRequest } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { eq, and, gte } from 'drizzle-orm'

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const parts = url.pathname.split('/');
  const userId = parts[parts.length - 2];
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get the user's active shift start time
    const activeShift = await db
      .select()
      .from(shifts)
      .where(and(
        eq(shifts.user_id, userId),
        eq(shifts.status, 'active')
      ))
      .then(rows => rows[0]);

    if (!activeShift) {
      return NextResponse.json({ error: 'No active shift found' }, { status: 404 });
    }

    const shiftStartTime = activeShift.start_time;

    // Get all sales for the user since shift start with payment method breakdown
    const userSales = await db
      .select({
        saleId: sales.id,
        totalAmount: sales.totalAmount,
        paymentMethod: saleItems.paymentMethod,
        itemAmount: saleItems.priceEach
      })
      .from(sales)
      .innerJoin(saleItems, eq(sales.id, saleItems.saleId))
      .where(
        and(
          eq(sales.userId, userId),
          gte(sales.createdAt, shiftStartTime)
        )
      )

    // Group sales by payment method
    const salesByPaymentMethod: { [key: string]: number } = {}
    let totalSales = 0

    userSales.forEach(sale => {
      const paymentMethod = sale.paymentMethod || 'Cash'
      if (!salesByPaymentMethod[paymentMethod]) {
        salesByPaymentMethod[paymentMethod] = 0
      }
      salesByPaymentMethod[paymentMethod] += Number(sale.itemAmount)
      totalSales += Number(sale.itemAmount)
    })

    // Calculate commission (10% for waitresses)
    const commission = totalSales * 0.1

    return NextResponse.json({
      totalSales,
      commission,
      salesByPaymentMethod,
      shiftStartTime: activeShift.start_time,
      shiftId: activeShift.id
    })
  } catch (error) {
    console.error('Error calculating cash up:', error)
    return NextResponse.json({ error: 'Failed to calculate cash up' }, { status: 500 })
  }
} 