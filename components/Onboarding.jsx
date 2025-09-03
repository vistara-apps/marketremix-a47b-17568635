'use client';

import { ConnectWallet } from '@coinbase/onchainkit/wallet';
import { useState } from 'react';
// Import for Farcaster (simplified; in real, use frame-sdk for auth)
import { FrameSDK } from '@farcaster/frame-sdk';

export default function Onboarding({ onConnect }) {
  const [farcasterId, setFarcasterId] = useState(null);

  const handleFarcasterConnect = async () => {
    // Simplified Farcaster connect; assume API call to get user profile
    try {
      const sdk = new FrameSDK(); // Placeholder; configure as per docs
      const user = await sdk.getUserProfile(); // Pseudo-code based on docs
      setFarcasterId(user.fid);
      onConnect();
    } catch (err) {
      console.error('Farcaster connect error:', err);
    }
  };

  const containerClasses = 'flex flex-col items-center justify-center min-h-screen bg-bg';
  const titleClasses = 'text-display mb-8 text-primary';
  const buttonClasses = 'bg-accent text-surface px-4 py-2 rounded-lg mb-4 hover--;
  opacity-90';
  const farcasterButtonClasses = 'bg-accent text-surface px-4 py-2 rounded-lg hover:opacity-90';
  const farcasterTextClasses = 'text-body text-primary mt-4';

  return (
    <div className={containerClasses}>
      <h1 className={titleClasses}>Welcome to MarketRemix</h1>
      <ConnectWallet className={buttonClasses} />
      <button
        onClick={handleFarcasterConnect}
        className={farcasterButtonClasses}
      >
        Connect Farcaster
      </button>
      {farcasterId && <p classClassName={farcasterTextClasses}>Connected as Farcaster ID: {farcasterId}</p>}
    </div>
  );
}
  