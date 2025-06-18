'use client';

import { useState } from 'react';
import Sidebar from './Sidebar';
import { Roles } from '@/types';
import Image from 'next/image';
import InventoryManagement from './Inventory';
import Orders from './Orders';
import NightclubDashboard from './Analytics';
import SwitchUsers from './SwitchUsers';

const WaitressDashboard = () => {
  const [activeSection, setActiveSection] = useState("dashboard");

  const renderContent = () => {
    

    switch (activeSection) {
      case "dashboard":
        return <NightclubDashboard />;
      case"users":
        return <SwitchUsers />;
      case "inventory":
        return <InventoryManagement />;
      case "orders":
        return <Orders />;
      default:
        return <div>Select a section</div>;
    }
  };

  return (
    <div className="flex min-h-screen bg-dark-background text-dark-foreground">
      <Sidebar role={Roles.ADMIN} onNavigate={setActiveSection} activeSection={activeSection} />
      <main className="ml-64 w-full p-8">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-bold">Admin Dashboard</h2>
          <div className="flex items-center space-x-4">
            <div className="bg-dark-card px-4 py-2 rounded-lg">
              <span className="text-accent-foreground">Admin</span>
            </div>
            <Image
              width={40}
              height={40}
              src="/globe.svg"
              alt="Admin profile"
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