'use client';
import { useState, useEffect } from 'react';

interface Tab {
  id: string;
  name: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export default function ClosedTabsPage() {
  const [tabs, setTabs] = useState<Tab[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reopenTabId, setReopenTabId] = useState<string | null>(null);
  const [adminPassword, setAdminPassword] = useState('');
  const [reopenError, setReopenError] = useState<string | null>(null);
  const [reopenSuccess, setReopenSuccess] = useState<string | null>(null);

  useEffect(() => {
    const fetchClosedTabs = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch('/api/tabs/closed');
        if (!res.ok) throw new Error('Failed to fetch closed tabs');
        const data = await res.json();
        setTabs(data);
      } catch (err: unknown) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError('An unknown error occurred');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchClosedTabs();
  }, []);

  const handleReopen = async (tabId: string) => {
    setReopenError(null);
    setReopenSuccess(null);
    if (!adminPassword) {
      setReopenError('Admin password required');
      return;
    }
    try {
      const res = await fetch(`/api/tabs/${tabId}/reopen`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminPassword }),
      });
      if (!res.ok) {
        const err = await res.json();
        setReopenError(err.error || 'Failed to reopen tab');
        return;
      }
      setReopenSuccess('Tab reopened successfully!');
      setTabs(tabs.filter(tab => tab.id !== tabId));
      setReopenTabId(null);
      setAdminPassword('');
    } catch (err: unknown) {
      if (err instanceof Error) {
        setReopenError(err.message);
      } else {
        setReopenError('An unknown error occurred');
      }
    }
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Closed Tabs</h2>
      {loading && <p>Loading...</p>}
      {error && <p className="text-red-500">{error}</p>}
      <ul className="space-y-4">
        {tabs.map(tab => (
          <li key={tab.id} className="border p-4 rounded flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <div className="font-semibold">{tab.name || 'Unnamed Tab'}</div>
              <div className="text-sm text-gray-500">Closed: {new Date(tab.updatedAt).toLocaleString()}</div>
            </div>
            <div className="mt-2 md:mt-0 flex flex-col md:flex-row md:items-center gap-2">
              {reopenTabId === tab.id ? (
                <>
                  <input
                    type="password"
                    placeholder="Admin password"
                    value={adminPassword}
                    onChange={e => setAdminPassword(e.target.value)}
                    className="border rounded px-2 py-1"
                  />
                  <button
                    className="bg-primary text-white px-3 py-1 rounded"
                    onClick={() => handleReopen(tab.id)}
                  >
                    Confirm
                  </button>
                  <button
                    className="text-gray-500 px-2"
                    onClick={() => { setReopenTabId(null); setAdminPassword(''); }}
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <button
                  className="bg-primary text-white px-3 py-1 rounded"
                  onClick={() => setReopenTabId(tab.id)}
                >
                  Reopen Tab
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
      {reopenError && <p className="text-red-500 mt-4">{reopenError}</p>}
      {reopenSuccess && <p className="text-green-600 mt-4">{reopenSuccess}</p>}
    </div>
  );
} 
