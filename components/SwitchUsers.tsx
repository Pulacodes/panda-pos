import React, { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import { FiUser, FiDollarSign } from 'react-icons/fi'

interface User {
  id: string
  name: string
  email: string
  role: string
}

const SwitchUsers = () => {
  const { data: session } = useSession()
  const [users, setUsers] = useState<User[]>([])
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [isCashUpOpen, setIsCashUpOpen] = useState(false)
  const [tips, setTips] = useState('')
  const [salesData, setSalesData] = useState<{ totalSales: number; commission: number }>({ totalSales: 0, commission: 0 })

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/users')
      const data = await response.json()
      setUsers(data)
    } catch (error) {
      console.error('Error fetching users:', error)
    }
  }

  const handleUserSwitch = async (user: User) => {
    try {
      const response = await fetch('/api/auth/switch-user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId: user.id }),
      })

      if (response.ok) {
        window.location.reload()
      }
    } catch (error) {
      console.error('Error switching user:', error)
    }
  }

  const handleCashUp = async (userId: string) => {
    try {
      const response = await fetch(`/api/users/${userId}/cash-up`)
      const data = await response.json()
      setSalesData(data)
      setIsCashUpOpen(true)
    } catch (error) {
      console.error('Error fetching cash up data:', error)
    }
  }

  const calculateTotalCommission = () => {
    const tipsAmount = parseFloat(tips) || 0
    return salesData.commission + tipsAmount
  }

  return (
    <div className="container mx-auto p-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-bold">Switch User</CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[400px] pr-4">
            <div className="space-y-4">
              {users.map((user) => (
                <div
                  key={user.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center space-x-4">
                    <Avatar>
                      <AvatarImage src={`https://avatar.vercel.sh/${user.email}`} />
                      <AvatarFallback>
                        <FiUser className="h-6 w-6" />
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="font-medium">{user.name}</h3>
                      <p className="text-sm text-gray-500">{user.email}</p>
                      <Badge variant="outline" className="mt-1">
                        {user.role}
                      </Badge>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {session?.user?.role === 'admin' && user.role === 'waitress' && (
                      <Dialog open={isCashUpOpen && selectedUser?.id === user.id} onOpenChange={setIsCashUpOpen}>
                        <DialogTrigger asChild>
                          <Button
                            variant="outline"
                            onClick={() => {
                              setSelectedUser(user)
                              handleCashUp(user.id)
                            }}
                          >
                            <FiDollarSign className="mr-2 h-4 w-4" />
                            Cash Up
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Cash Up - {user.name}</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4 py-4">
                            <div className="space-y-2">
                              <Label>Total Sales</Label>
                              <p className="text-2xl font-bold">${salesData.totalSales.toFixed(2)}</p>
                            </div>
                            <div className="space-y-2">
                              <Label>Commission (10%)</Label>
                              <p className="text-2xl font-bold">${salesData.commission.toFixed(2)}</p>
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="tips">Tips</Label>
                              <Input
                                id="tips"
                                type="number"
                                value={tips}
                                onChange={(e) => setTips(e.target.value)}
                                placeholder="Enter tips amount"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label>Total Commission</Label>
                              <p className="text-2xl font-bold text-green-600">
                                ${calculateTotalCommission().toFixed(2)}
                              </p>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                    )}
                    <Button
                      onClick={() => handleUserSwitch(user)}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      Switch
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  )
}

export default SwitchUsers