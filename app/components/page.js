'use client';

import { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import AppShell from '../../components/AppShell';
import Link from 'next/link';
import { Transaction, TransactionButton } from '@coinbase/onchainkit/transaction';
import { componentPaymentContract } from '../../lib/contracts';

export default function ComponentsPage() {
  const { address, isConnected } = useAccount();
  const [components, setComponents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeType, setActiveType] = useState('all');
  const [purchasedComponents, setPurchasedComponents] = useState([]);
  const [userId, setUserId] = useState(null);

  // Component types
  const types = [
    { id: 'all', name: 'All Components' },
    { id: 'pricing', name: 'Pricing Models' },
    { id: 'onboarding', name: 'Onboarding Flows' },
    { id: 'monetization', name: 'Monetization Strategies' },
  ];

  useEffect(() => {
    // Simulate setting userId from address (or Farcaster later)
    if (isConnected && !userId) {
      setUserId(address);
    }
  }, [isConnected, address, userId]);

  useEffect(() => {
    // Fetch components
    const fetchComponents = async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/components${activeType !== 'all' ? `?type=${activeType}` : ''}`);
        
        if (!res.ok) {
          throw new Error('Failed to fetch components');
        }
        
        const data = await res.json();
        setComponents(data);
      } catch (err) {
        console.error(err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    
    fetchComponents();
  }, [activeType]);

  useEffect(() => {
    // Fetch purchased components if user is connected
    const fetchPurchasedComponents = async () => {
      if (!userId) return;
      
      try {
        const res = await fetch(`/api/payments?userId=${userId}`);
        
        if (!res.ok) {
          throw new Error('Failed to fetch payment history');
          return;
        }
        
        const payments = await res.json();
        
        // Extract component IDs from payments
        const componentIds = payments
          .filter(payment => payment.itemType === 'component')
          .map(payment => payment.itemId);
          
        setPurchasedComponents(componentIds);
      } catch (err) {
        console.error(err);
      }
    };
    
    fetchPurchasedComponents();
  }, [userId]);

  const handlePurchaseSuccess = async (componentId) => {
    try {
      // Record payment
      await fetch('/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          amount: '10',
          itemType: 'component',
          itemId: componentId,
          transactionHash: 'demo_transaction_hash', // In real app, get from transaction
        }),
      });
      
      // Update purchased components
      setPurchasedComponents([...purchasedComponents, componentId]);
    } catch (err) {
      console.error(err);
      setError('Failed to record payment');
    }
  };

  const isComponentPurchased = (componentId) => {
    return purchasedComponents.includes(componentId);
  };

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-primary">Business Model Components</h1>
          <Link href="/" className="bg-bg text-primary px-4 py-2 rounded-lg hover:bg-gray-200">
            Back to Home
          </Link>
        </div>
        
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg mb-8">
            {error}
          </div>
        )}
        
        {/* Type Filter */}
        <div className="flex flex-wrap gap-2 mb-8">
          {types.map((type) => (
            <button
              key={type.id}
              onClick={() => setActiveType(type.id)}
              className={`px-4 py-2 rounded-lg ${
                activeType === type.id
                  ? 'bg-accent text-surface'
                  : 'bg-bg text-primary hover:bg-gray-200'
              }`}
            >
              {type.name}
            </button>
          ))}
        </div>
        
        {/* Components Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading ? (
            Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="animate-pulse bg-surface p-6 rounded-lg shadow-card">
                <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-2/3 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-1/3 mb-4"></div>
                <div className="h-10 bg-gray-200 rounded"></div>
              </div>
            ))
          ) : (
            components.map((component) => (
              <div key={component.componentId} className="bg-surface p-6 rounded-lg shadow-card">
                <div className="flex justify-between items-start mb-4">
                  <h2 className="text-xl font-bold text-primary">{component.name}</h2>
                  <span className="px-2 py-1 bg-bg text-primary text-xs rounded-full">
                    {component.type}
                  </span>
                </div>
                <p className="text-primary mb-4">{component.description}</p>
                {component.usageExamples && (
                  <p className="text-sm text-primary opacity-80 mb-4">
                    Common in: {component.usageExamples}
                  </p>
                )}
                
                {component.metaData?.premium && !isComponentPurchased(component.componentId) ? (
                  <Transaction
                    chainId={8453} // Base
                    contracts={[componentPaymentContract]}
                    onSuccess={() => handlePurchaseSuccess(component.componentId)}
                    onError={(err) => console.error('Payment error:', err)}
                  >
                    <TransactionButton text="Unlock for $10" className="w-full bg-accent text-surface px-4 py-2 rounded-lg hover:opacity-90" />
                  </Transaction>
                ) : (
                  <button
                    className="w-full bg-primary text-surface px-4 py-2 rounded-lg hover:opacity-90"
                    onClick={() => {
                      // In a real app, this would add the component to the current project
                      alert(`Component "${component.name}" added to your project!`);
                    }}
                  >
                    {component.metaData?.premium ? 'Use Premium Component' : 'Use Free Component'}
                  </button>
                )}
              </div>
            ))
          )}
        </div>
        
        {components.length === 0 && !loading && (
          <div className="text-center py-12">
            <p className="text-lg text-primary mb-4">No components found for this type.</p>
            <button
              onClick={() => setActiveType('all')}
              className="bg-accent text-surface px-4 py-2 rounded-lg hover:opacity-90"
            >
              View All Components
            </button>
          </div>
        )}
      </div>
    </AppShell>
  );
}

