'use client';
import React, { useState, useEffect } from 'react'
import { useSession, signIn } from 'next-auth/react'
import { Card } from '@/components/ui/card'
import { CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import { FiUser, FiDollarSign, FiCreditCard, FiSmartphone, FiClock, FiPower } from 'react-icons/fi'
import { useRouter } from 'next/navigation';

interface User {
  id: string
  name: string
  email: string
  role: string
}

interface SalesData {
  totalSales: number
  commission: number
  salesByPaymentMethod: { [key: string]: number }
  shiftStartTime?: string
  shiftId?: string
}

const SwitchUsers = () => {
  const { data: session } = useSession()
  const router = useRouter();

  const [users, setUsers] = useState<User[]>([])
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false)
  const [isCashUpOpen, setIsCashUpOpen] = useState(false)
  const [tips, setTips] = useState('')
  const [salesData, setSalesData] = useState<SalesData>({ 
    totalSales: 0, 
    commission: 0, 
    salesByPaymentMethod: {} 
  })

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

  const handleUserSwitch = async () => {
    if (!selectedUser) return
    setError('')

    const res = await signIn("credentials", {
      redirect: false,
      email: selectedUser.email,
      password,
    })

    if (!res?.error) {
      // Start shift for the user
      try {
        await fetch('/api/shifts', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
        })
      } catch (error) {
        console.error('Error starting shift:', error)
      }

      setIsPasswordModalOpen(false)
      setPassword('')
      router.refresh();
    } else {
      setError("Invalid password. Try again.")
    }
  }

  const handleCashUp = async (userId: string) => {
    try {
      const response = await fetch(`/api/users/${userId}/cash-up`)
      if (response.ok) {
        const data = await response.json()
        setSalesData(data)
        setIsCashUpOpen(true)
      } else {
        const errorData = await response.json()
        alert(errorData.error || 'Failed to fetch cash up data')
      }
    } catch (error) {
      console.error('Error fetching cash up data:', error)
      alert('Failed to fetch cash up data')
    }
  }

  const handleEndShift = async (userId: string) => {
    try {
      const response = await fetch('/api/shifts/end', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId }),
      })

      if (response.ok) {
        alert('Shift ended successfully')
        setIsCashUpOpen(false)
      } else {
        const errorData = await response.json()
        alert(errorData.error || 'Failed to end shift')
      }
    } catch (error) {
      console.error('Error ending shift:', error)
      alert('Failed to end shift')
    }
  }

  const calculateTotalCommission = () => {
    const tipsAmount = parseFloat(tips) || 0
    return salesData.commission + tipsAmount
  }

  const getPaymentMethodIcon = (method: string) => {
    switch (method.toLowerCase()) {
      case 'card':
        return <FiCreditCard className="h-4 w-4" />
      case 'mpesa':
      case 'ecocash':
      case 'ewallet':
        return <FiSmartphone className="h-4 w-4" />
      default:
        return <FiDollarSign className="h-4 w-4" />
    }
  }

  const formatShiftStartTime = (startTime: string) => {
    return new Date(startTime).toLocaleString()
  }

  const renderCashUpModal = (user: User) => {
    const isWaitress = user.role === 'waitress'
    
    return (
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
            Sales Summary
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Sales Summary - {user.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {salesData.shiftStartTime && (
              <div>
                <Label>Shift Start Time</Label>
                <p className="text-sm text-gray-600 flex items-center">
                  <FiClock className="mr-1 h-4 w-4" />
                  {formatShiftStartTime(salesData.shiftStartTime)}
                </p>
              </div>
            )}
            
            <div>
              <Label>Total Sales</Label>
              <p className="text-2xl font-bold">M{salesData.totalSales.toFixed(2)}</p>
            </div>
            
            <div>
              <Label>Sales by Payment Method</Label>
              <div className="space-y-2 mt-2">
                {Object.entries(salesData.salesByPaymentMethod).map(([method, amount]) => (
                  <div key={method} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <div className="flex items-center space-x-2">
                      {getPaymentMethodIcon(method)}
                      <span className="font-medium capitalize">{method}</span>
                    </div>
                    <span className="font-bold">M{amount.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>

            {isWaitress && (
              <>
                <div>
                  <Label>Commission (10%)</Label>
                  <p className="text-2xl font-bold">M{salesData.commission.toFixed(2)}</p>
                </div>
                <div>
                  <Label htmlFor="tips">Tips</Label>
                  <Input
                    id="tips"
                    type="number"
                    value={tips}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTips(e.target.value)}
                    placeholder="Enter tips amount"
                  />
                </div>
                <div>
                  <Label>Total Commission</Label>
                  <p className="text-2xl font-bold text-green-600">
                    M{calculateTotalCommission().toFixed(2)}
                  </p>
                </div>
              </>
            )}

            {session?.user?.role === 'admin' && (
              <div className="pt-4 border-t">
                <Button
                  onClick={() => handleEndShift(user.id)}
                  variant="destructive"
                  className="w-full"
                >
                  <FiPower className="mr-2 h-4 w-4" />
                  End Shift
                </Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    )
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
                <div key={user.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors">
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
                      <Badge variant="outline" className="mt-1">{user.role}</Badge>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    {session?.user?.role === 'admin' && renderCashUpModal(user)}

                    <Dialog open={isPasswordModalOpen && selectedUser?.id === user.id} onOpenChange={setIsPasswordModalOpen}>
                      <DialogTrigger asChild>
                        <Button
                          onClick={() => {
                            setSelectedUser(user)
                            setPassword('')
                            setError('')
                            setIsPasswordModalOpen(true)
                          }}
                          className="bg-blue-600 hover:bg-blue-700"
                        >
                          Switch
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Enter Password for {user.name}</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <Label htmlFor="password">Password</Label>
                          <Input
                           id="password"
                           type="password"
                           placeholder="••••••••"
                           value={password}
                           onChange={e => setPassword(e.target.value)}
                          />
                          {error && <p className="text-sm text-red-500">{error}</p>}
                          <Button onClick={handleUserSwitch} className="w-full bg-blue-600 hover:bg-blue-700">
                            Confirm Switch
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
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
