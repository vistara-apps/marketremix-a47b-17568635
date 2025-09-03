'use client';

import { useState } from 'react';

export default function ABTestInput({ projectId, onUpdate, variant = 'text' }) {
  const [variations, setVariations] = useState(['Variation A', 'Variation B']);
  const isUrl = variant === 'url';

  const handleTrack = async () => {
    // Simulate tracking; update project
    try {
      await fetch('/api/projects', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId, updates: { abTests: variations } }),
      });
      onUpdate({ abTests: variations });
    } catch (err) {
      console.error(err);
    }
  };

  const containerClasses = 'p-6 shadow-card rounded-lg bg-surface mb-8 border border-white/10';
  const titleClasses = 'text-2xl font-bold mb-6 text-primary';
  const inputClasses = 'w-full p-3 border border-gray-300 rounded-md mb-3 focus:outline-none focus:ring-2 focus:ring-accent';
  const buttonClasses = 'bg-accent text-surface px-6 py-3 rounded-lg hover:opacity-90';

  return (
    <div className={containerClasses}>
      <h2 className={titleClasses}>Value Proposition A/B Testing</h2>
      {variations.map((varr, idx) => (
        <input
          key={idx}
          type={isUrl ? 'url' : 'text'}
          className={inputClasses}
          value={varr}
          onChange={e => {
            const newVars = [...variations];
            newVars[idx] = e.target.value;
            setVariations(newVars);
          }}
          placeholder={`Enter ${varr}`}
        />
      ))}
      <button onClick={handleTrack} className={buttonClasses}>
        Track Variations
      </button>
    </div>
  );
}
