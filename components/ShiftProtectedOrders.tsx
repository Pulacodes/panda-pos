'use client';

import { useState, useEffect } from 'react';
import Orders from './Orders';
import StartShiftButton from './StartShiftButton';
import { FiAlertTriangle } from 'react-icons/fi';

interface ShiftStatus {
  hasActiveShift: boolean;
  shift: {
    id: string;
    start_time: string;
    status: string;
  } | null;
}

const ShiftProtectedOrders = () => {
  const [shiftStatus, setShiftStatus] = useState<ShiftStatus>({ hasActiveShift: false, shift: null });
  const [isLoading, setIsLoading] = useState(true);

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
    } catch {
      console.error('Error fetching shift status');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  if (!shiftStatus.hasActiveShift) {
    return (
      <div className="space-y-6">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
          <div className="flex items-center space-x-3 mb-4">
            <FiAlertTriangle className="h-6 w-6 text-yellow-600" />
            <h3 className="text-lg font-semibold text-yellow-800">No Active Shift</h3>
          </div>
          <p className="text-yellow-700 mb-4">
            You need to start a shift before you can access orders. Please contact an administrator to start your shift.
          </p>
          <div className="flex justify-center">
            <StartShiftButton />
          </div>
        </div>
      </div>
    );
  }

  return <Orders />;
};

export default ShiftProtectedOrders; 