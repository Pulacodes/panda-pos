import { db } from '@/lib/db'
import { users } from '@/drizzle/schema'
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { eq } from 'drizzle-orm'

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get the current user to check if they're an admin
    const [currentUser] = await db
      .select()
      .from(users)
      .where(eq(users.email, session.user.email))

    if (!currentUser || currentUser.role !== 'admin') {
      return NextResponse.json({ error: 'Only admins can switch users' }, { status: 403 })
    }

    const { userId } = await req.json()

    // Get the target user
    const [targetUser] = await db
      .select()
      .from(users)
      .where(eq(users.id, userId))

    if (!targetUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // In a real application, you would implement proper session management here
    // For now, we'll just return success and let the client handle the switch
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error switching user:', error)
    return NextResponse.json({ error: 'Failed to switch user' }, { status: 500 })
  }
} 