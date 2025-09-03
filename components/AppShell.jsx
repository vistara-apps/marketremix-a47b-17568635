'use client';

import { Wallet } from '@coinbase/onchainkit/wallet';

export default function AppShell({ children, variant = 'default' }) {
  const isGlass = variant === 'glass';
  const baseClasses = `min-h-screen ${isGlass ? 'bg-opacity-50 backdrop-blur-md' : ''}`;
  const headerClasses = 'flex justify-between items-center p-4 shadow-card bg-surface';
  const mainClasses = 'flex-1';

  return (
    <div className={baseClasses}>
      <header className={headerClasses}>
        <h1 className="text-2xl font-bold text-primary">MarketRemix</h1>
        <Wallet className="w-fit" />
      </header>
      <main className={mainClasses}>
        {children}
      </main>
    </div>
  );
}
  