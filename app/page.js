'use client';

import { useAccount } from 'wagmi';
import { useState } from 'react';
import AppShell from '../components/AppShell';
import ProjectList from '../components/ProjectList';
import Onboarding from '../components/Onboarding';

export default function Home() {
  const { address, isConnected } = useAccount();
  const [userId, setUserId] = useState(null);

  // Simulate setting userId from address (or Farcaster later)
  if (isConnected && !userId) {
    setUserId(address);
  }

  return (
    <AppShell>
      {!isConnected ? (
        <Onboarding onConnect={() => {}} />
      ) : (
        <div className="max-w-7xl mx-auto px-6">
          <h1 className="text-4xl font-bold mb-8">Your Projects</h1>
          <ProjectList userId={userId} />
        </div>
      )}
    </AppShell>
  );
}
  