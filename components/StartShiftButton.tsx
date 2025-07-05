'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FiPlay, FiClock } from 'react-icons/fi';

interface ShiftStatus {
  hasActiveShift: boolean;
  shift: {
    id: string;
    start_time: string;
    status: string;
  } | null;
}

const StartShiftButton = () => {
  const [shiftStatus, setShiftStatus] = useState<ShiftStatus>({ hasActiveShift: false, shift: null });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchShiftStatus();
  }, []);

  const fetchShiftStatus = async () => {
    try {
      const response = await fetch('/api/shifts/status');
      if (response.ok) {
        const data = await response.json();
        setShiftStatus(data);
      }
    } catch (err) {
      console.error('Error fetching shift status:', err);
    }
  };

  const handleStartShift = async () => {
    if (!adminPassword.trim()) {
      setError('Admin password is required');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('/api/shifts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ adminPassword }),
      });

      if (response.ok) {
        setIsModalOpen(false);
        setAdminPassword('');
        await fetchShiftStatus(); // Refresh status
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to start shift');
      }
    } catch {
      setError('Failed to start shift');
    } finally {
      setIsLoading(false);
    }
  };

  // Don't show button if shift is already active
  if (shiftStatus.hasActiveShift) {
    return (
      <div className="flex items-center space-x-2 text-green-600 bg-green-50 px-4 py-2 rounded-lg">
        <FiClock className="h-5 w-5" />
        <span className="font-medium">Shift Active</span>
        <span className="text-sm text-gray-600">
          Started at {shiftStatus.shift?.start_time ? new Date(shiftStatus.shift.start_time).toLocaleTimeString() : ''}
        </span>
      </div>
    );
  }

  return (
    <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
      <DialogTrigger asChild>
        <Button 
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium flex items-center space-x-2"
          onClick={() => setIsModalOpen(true)}
        >
          <FiPlay className="h-5 w-5" />
          <span>Start Shift</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Start Shift</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div>
            <Label htmlFor="adminPassword">Admin Password</Label>
            <Input
              id="adminPassword"
              type="password"
              value={adminPassword}
              onChange={(e) => setAdminPassword(e.target.value)}
              placeholder="Enter admin password"
              className="mt-1"
            />
          </div>
          {error && (
            <div className="text-red-600 text-sm">{error}</div>
          )}
          <div className="flex justify-end space-x-2">
            <Button
              variant="outline"
              onClick={() => {
                setIsModalOpen(false);
                setAdminPassword('');
                setError('');
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleStartShift}
              disabled={isLoading || !adminPassword.trim()}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {isLoading ? 'Starting...' : 'Start Shift'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default StartShiftButton; 