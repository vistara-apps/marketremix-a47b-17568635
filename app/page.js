'use client';

import { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import AppShell from '../components/AppShell';
import Onboarding from '../components/Onboarding';
import ProjectList from '../components/ProjectList';
import Link from 'next/link';

export default function HomePage() {
  const { address, isConnected } = useAccount();
  const [userId, setUserId] = useState(null);
  const [farcasterId, setFarcasterId] = useState(null);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Simulate setting userId from address (or Farcaster later)
  useEffect(() => {
    if (isConnected && !userId) {
      setUserId(address);
      
      // Fetch user data or create user if not exists
      const fetchOrCreateUser = async () => {
        try {
          // Check if user exists
          const res = await fetch(`/api/users?farcasterId=${address}`);
          
          if (res.ok) {
            // User exists
            const data = await res.json();
            setUserId(data.userId);
          } else {
            // Create new user
            const createRes = await fetch('/api/users', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                farcasterId: address,
              }),
            });
            
            if (createRes.ok) {
              const data = await createRes.json();
              setUserId(data.userId);
            }
          }
        } catch (err) {
          console.error(err);
        }
      };
      
      fetchOrCreateUser();
    }
  }, [isConnected, address, userId]);

  // Fetch projects when userId is available
  useEffect(() => {
    if (!userId) return;
    
    const fetchProjects = async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/projects?userId=${userId}`);
        
        if (!res.ok) {
          throw new Error('Failed to fetch projects');
        }
        
        const data = await res.json();
        setProjects(data);
      } catch (err) {
        console.error(err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    
    fetchProjects();
  }, [userId]);

  const handleFarcasterConnect = (id) => {
    setFarcasterId(id);
  };

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-primary">MarketRemix</h1>
          <div className="flex gap-4">
            <Link href="/templates" className="bg-bg text-primary px-4 py-2 rounded-lg hover:bg-gray-200">
              Templates
            </Link>
            <Link href="/components" className="bg-bg text-primary px-4 py-2 rounded-lg hover:bg-gray-200">
              Components
            </Link>
          </div>
        </div>
        
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg mb-8">
            {error}
          </div>
        )}
        
        {!isConnected ? (
          <Onboarding onFarcasterConnect={handleFarcasterConnect} />
        ) : (
          <ProjectList
            projects={projects}
            loading={loading}
            userId={userId}
          />
        )}
      </div>
    </AppShell>
  );
}

