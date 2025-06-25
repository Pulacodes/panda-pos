import { db } from '@/lib/db'
import { users } from '@/drizzle/schema'
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { eq } from 'drizzle-orm'
import bcrypt from 'bcryptjs'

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
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
      }

    const { userId, password } = await req.json()


    // Get the target user
    const [targetUser] = await db
      .select()
      .from(users)
      .where(eq(users.id, userId))

    if (!targetUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }
    const passwordMatch = await bcrypt.compare(password, targetUser.password)
    if (!passwordMatch) {
      return NextResponse.json({ error: 'Incorrect password' }, { status: 401 })
    }

    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error switching user:', error)
    return NextResponse.json({ error: 'Failed to switch user' }, { status: 500 })
  }
} 