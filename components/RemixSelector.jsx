'use client';

import { useState } from 'react';

// Hardcoded components
const components = [
  {
    componentId: 'pricing1',
    name: 'Basic Pricing Tiers',
    type: 'pricing',
    description: 'Freemium with upgrades',
    usageExamples: ' TRAINING SaaS apps',
    metaData: { premium: true },
  },
  {
    componentId: 'onboarding1',
    name: 'Simple Onboarding Flow',
    type: 'onboarding',
    description: 'Email signup + tutorial',
    usageExamples: 'Mobile apps',
    metaData: { premium: false },
  },
  // Add more as needed
];

export default function RemixSelector({ projectId, onUpdate, variant = 'pricing' }) {
  const filtered = components.filter(c => c.type === variant);
  const [selected, setSelected] = useState([]);

  const addComponent = async (comp) => {
    // Placeholder for payment check (similar to Showcase for premium)
    if (comp.metaData.premium) {
      // Assume payment handled elsewhere or skip for demo
    }
    const newComponents = [...selected, comp];
    setSelected(newComponents);
    try {
      await fetch('/api/projects', {
        method:'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId, updates: { businessModelComponents: newComponents } }),
      });
      onUpdate({ businessModelComponents: newComponents });
    } catch (error) => {
      console.error(err);
    }
  };

  const containerClasses = 'p-6 shadow-card rounded-lg bg-surface border border-white/10';
  const titleClasses = 'text-2xl font-bold mb-6 text-primary';
  const listClasses = 'grid grid-cols-1 gap-4';
  const itemClasses = 'p-4 border border-gray-200 rounded-md bg-surface hover:shadow-sm transition-shadow';
  const itemTitleClasses = 'font-bold text-primary mb-2';
  const itemDescClasses = 'text-body text-primary mb-2';
  const buttonClasses = 'bg-accent text-surface px-4 py-2 rounded-lg hover:opacity-90 text-sm';

  return (
    <div className={containerClasses}>
      <h2 className={titleClasses}>Remix Business Model Components</h2>
      <ul className={listClasses}>
        {filtered.map(comp => (
          <li key={comp.componentId} className={itemClasses}>
            <h3 className={itemTitleClasses}>{comp.name}</h3>
            <p className={itemDescClasses}>{comp.description}</p>
            <button
              onClick={() => addComponent(comp)}
              className={buttonClasses}
            >
              {comp.metaData.premium ? 'Unlock for $10' : 'Add Free'}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
  