'use client';

import { useEffect, useState } from 'react';
import NightclubOrders from './TabItemsModal';
import { useRouter } from 'next/navigation';

interface Tab {
  id: string;
  name: string;
  status: string;
  createdAt: string;
}

export default function TabList() {
  const [tabs, setTabs] = useState<Tab[]>([]);
  const [selectedTabId, setSelectedTabId] = useState<string | null>(null);
  const [showNewTableModal, setShowNewTableModal] = useState(false);
  const [newTableName, setNewTableName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const router = useRouter();

  useEffect(() => {
    const fetchTabs = async () => {
      const res = await fetch('/api/tabs');
      const data = await res.json();
      setTabs(data.filter((tab: Tab) => tab.status === 'open'));
    };
    fetchTabs();
  }, []);

  const handleCreateTable = async () => {
    if (!newTableName.trim()) return;
    
    setIsLoading(true);
    try {
      const response = await fetch('/api/tabs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: newTableName.trim(),
        }),
      });

      if (!response.ok) throw new Error('Failed to create table');
      
      const newTab = await response.json();
      setTabs(prev => [...prev, newTab]);
      setShowNewTableModal(false);
      setNewTableName('');
    } catch (error) {
      console.error('Error creating table:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCloseTab = (shouldRefresh = false) => {
    setSelectedTabId(null);
    if (shouldRefresh) router.refresh();
  };
  
  // Filtered tabs based on search and date
  const filteredTabs = tabs.filter((tab) => {
    const matchesSearch = tab.name.toLowerCase().includes(search.toLowerCase());
    const createdAtDate = new Date(tab.createdAt);
    const matchesStart = startDate ? createdAtDate >= new Date(startDate) : true;
    const matchesEnd = endDate ? createdAtDate <= new Date(endDate) : true;
    return matchesSearch && matchesStart && matchesEnd;
  });

  if (selectedTabId) {
    return <NightclubOrders tabId={selectedTabId} onClose={() => handleCloseTab(true)} />;
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
        <h2 className="text-xl font-bold">Open Tabs</h2>
        <div className="flex flex-col sm:flex-row gap-2 items-center">
          <input
            type="text"
            placeholder="Search tabs..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:outline-none"
          />
          <input
            type="date"
            value={startDate}
            onChange={e => setStartDate(e.target.value)}
            className="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:outline-none"
          />
          <input
            type="date"
            value={endDate}
            onChange={e => setEndDate(e.target.value)}
            className="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:outline-none"
          />
          <button
            onClick={() => setShowNewTableModal(true)}
            className="bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-opacity-90 transition-colors"
          >
            New Table
          </button>
        </div>
      </div>

      <ul className="space-y-2">
        {filteredTabs.length > 0 ? filteredTabs.map((tab) => (
          <li
            key={tab.id}
            className="p-4 border rounded shadow-sm bg-white dark:bg-gray-800 cursor-pointer hover:bg-gray-100"
            onClick={() => setSelectedTabId(tab.id)}
          >
            <p className="font-semibold">{tab.name || 'Untitled Tab'}</p>
            <p className="text-sm text-gray-500">Opened at {new Date(tab.createdAt).toLocaleTimeString()}</p>
          </li>
        )) : (
          <div className='flex justify-between items-center'>
            <h2 className='text-2xl text-gray-500 font-bold'>No open tabs</h2>
          </div>
        )}
      </ul>

      {/* New Table Modal */}
      {showNewTableModal && (
        <div className="fixed inset-0 bg-[url('/collage.jpg')] bg-cover bg-center flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full">
            <h3 className="text-xl font-bold mb-4">Open New Table</h3>
            <div className="space-y-4">
              <div>
                <label htmlFor="tableName" className="block text-sm font-medium mb-1">
                  Table Name
                </label>
                <input
                  type="text"
                  id="tableName"
                  value={newTableName}
                  onChange={(e) => setNewTableName(e.target.value)}
                  placeholder="Enter table name"
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => {
                    setShowNewTableModal(false);
                    setNewTableName('');
                  }}
                  className="px-4 py-2 border rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateTable}
                  disabled={isLoading || !newTableName.trim()}
                  className="bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-opacity-90 transition-colors disabled:opacity-50"
                >
                  {isLoading ? 'Creating...' : 'Create Table'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
