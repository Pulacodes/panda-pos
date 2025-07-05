'use client';
import { useSession } from 'next-auth/react';
import { useState } from 'react';
import Sidebar from './Sidebar';
import { Roles } from '@/types';
import Image from 'next/image';
import ShiftProtectedOrders from './ShiftProtectedOrders';
import ClosedTabsPage from '@/app/dashboard/closed-tabs/page';
import StartShiftButton from './StartShiftButton';
import SwitchUsers from './SwitchUsers';

const WaitressDashboard = () => {
  const [activeSection, setActiveSection] = useState("orders");
  const { data: session, status } = useSession();
  if (status === "loading") {
    return <div>Loading...</div>;
  }

  if (!session?.user?.email) {
    return <div>Unauthorized</div>;
  }

  const renderContent = () => {
    

    switch (activeSection) {
      
      case"users":
        return <SwitchUsers />;

      case "orders":
        return <ShiftProtectedOrders />;
      case "closed-tabs":
       return <ClosedTabsPage/>;
      default:
        return <div>Select a section</div>;
    }
  };

  return (
    <div className="flex min-h-screen bg-dark-background text-dark-foreground">
      <Sidebar role={Roles.WAITRESS} onNavigate={setActiveSection} activeSection={activeSection} />
      <main className="ml-64 w-full p-8">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-bold">Waitress Dashboard</h2>
          <div className="flex items-center space-x-4">
            <StartShiftButton />
            <div className="bg-dark-card px-4 py-2 rounded-lg">
              <span className="text-accent-foreground">{session?.user?.name}</span>
            </div>
            <Image
              width={40}
              height={40}
              src="/waitress.png"
              alt="Waitress profile"
              className="w-10 h-10 rounded-full"
            />
          </div>
        </div>
        {renderContent()}
      </main>
    </div>
  );
};

export default WaitressDashboard;