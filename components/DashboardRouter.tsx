'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import AdminDashboard from "@/components/AdminDashboard";
import BartenderDashboard from "@/components/BartenderDashbaord";
import WaiterDashboard from "@/components/WaitressDashboard";

export default function DashboardRouter() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [lastActivity, setLastActivity] = useState(Date.now());

  useEffect(() => {
    const TIMEOUT_DURATION = 6 * 60 * 1000;

    const updateLastActivity = () => setLastActivity(Date.now());
    const checkTimeout = () => {
      if (Date.now() - lastActivity > TIMEOUT_DURATION) {
        router.push('/auth/login');
      }
    };

    window.addEventListener('mousemove', updateLastActivity);
    window.addEventListener('keydown', updateLastActivity);
    window.addEventListener('click', updateLastActivity);
    window.addEventListener('scroll', updateLastActivity);

    const intervalId = setInterval(checkTimeout, 60000);

    return () => {
      clearInterval(intervalId);
      window.removeEventListener('mousemove', updateLastActivity);
      window.removeEventListener('keydown', updateLastActivity);
      window.removeEventListener('click', updateLastActivity);
      window.removeEventListener('scroll', updateLastActivity);
    };
  }, [lastActivity, router]);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login');
    }
  }, [status, router]);

  if (status === 'loading') {
    return <div className="min-h-screen flex justify-center items-center">Loading...</div>;
  }

  if (!session?.user?.role) {
    return <div className="min-h-screen flex justify-center items-center text-red-500">Access denied. Please log in.</div>;
  }

  switch (session.user.role) {
    case "admin":
      return <AdminDashboard/>;
    case "bartender":
      return <BartenderDashboard />;
    case "waitress":
      return <WaiterDashboard />;
    default:
      return <div className="min-h-screen flex justify-center items-center text-red-500">Unknown role</div>;
  }
}
