import { db } from '@/lib/db'
import { sales } from '@/drizzle/schema'
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { eq, and, gte } from 'drizzle-orm'

export async function GET(
  request: Request,
  context: { params: { userId: string } }
) {
  const { userId } = context.params;
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get today's start time
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    // Get all sales for the waitress today
    const waitressSales = await db
      .select({
        totalAmount: sales.totalAmount
      })
      .from(sales)
      .where(
        and(
          eq(sales.userId, userId),
          gte(sales.createdAt, today)
        )
      )

    // Calculate total sales and commission
    const totalSales = waitressSales.reduce((sum, sale) => sum + Number(sale.totalAmount), 0)
    const commission = totalSales * 0.1 // 10% commission

    return NextResponse.json({
      totalSales,
      commission
    })
  } catch (error) {
    console.error('Error calculating cash up:', error)
    return NextResponse.json({ error: 'Failed to calculate cash up' }, { status: 500 })
  }
} 