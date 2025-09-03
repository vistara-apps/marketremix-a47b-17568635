'use client';

import { useParams } from 'next/navigation';
import { useState, useEffect } from 'react';
import AppShell from '../../../components/AppShell';
import Link from 'next/link';

export default function ShowcasePage() {
  const { projectId } = useParams();
  const [showcase, setShowcase] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Fetch showcase data
    const fetchShowcase = async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/showcase?projectId=${projectId}`);
        
        if (!res.ok) {
          throw new Error('Failed to fetch showcase data');
        }
        
        const data = await res.json();
        setShowcase(data);
      } catch (err) {
        console.error(err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    
    fetchShowcase();
  }, [projectId]);

  if (loading) {
    return (
      <AppShell variant="glass">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="animate-pulse">
            <div className="h-10 bg-gray-200 rounded w-3/4 mb-6"></div>
            <div className="h-6 bg-gray-200 rounded w-1/2 mb-4"></div>
            <div className="h-6 bg-gray-200 rounded w-1/3 mb-8"></div>
            <div className="h-40 bg-gray-200 rounded mb-8"></div>
            <div className="h-40 bg-gray-200 rounded"></div>
          </div>
        </div>
      </AppShell>
    );
  }

  if (error || !showcase) {
    return (
      <AppShell>
        <div className="max-w-7xl mx-auto px-6 py-12">
          <h1 className="text-4xl font-bold mb-4 text-primary">Error</h1>
          <p className="text-lg mb-6 text-primary">{error || 'Showcase not found'}</p>
          <Link href="/" className="bg-accent text-surface px-6 py-3 rounded-lg hover:opacity-90">
            Return Home
          </Link>
        </div>
      </AppShell>
    );
  }

  // Extract data from showcase
  const { ideaName, validationData, metrics, highlights, businessModelComponents } = showcase;
  
  // Parse JSON fields if needed
  const parsedValidationData = typeof validationData === 'string' 
    ? JSON.parse(validationData) 
    : validationData || {};
    
  const parsedBusinessModelComponents = typeof businessModelComponents === 'string'
    ? JSON.parse(businessModelComponents)
    : businessModelComponents || [];

  return (
    <AppShell variant="glass">
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 text-primary">{ideaName}</h1>
          <p className="text-lg text-primary opacity-80">
            Market Validation Showcase
          </p>
        </div>
        
        {/* Metrics Section */}
        <div className="bg-surface p-8 rounded-lg shadow-card mb-8">
          <h2 className="text-2xl font-bold mb-6 text-primary">Key Metrics</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-4 bg-bg rounded-md">
              <h3 className="font-semibold mb-2 text-primary">Target Audience</h3>
              <p className="text-primary">{metrics?.targetAudience || parsedValidationData.keyMetrics || 'Not specified'}</p>
            </div>
            <div className="p-4 bg-bg rounded-md">
              <h3 className="font-semibold mb-2 text-primary">Problem Severity</h3>
              <p className="text-primary">{metrics?.problemSeverity || parsedValidationData.painPoints || 'Not specified'}</p>
            </div>
            <div className="p-4 bg-bg rounded-md">
              <h3 className="font-semibold mb-2 text-primary">Willingness to Pay</h3>
              <p className="text-primary">{metrics?.willingnessToPay || parsedValidationData.trends || 'Not specified'}</p>
            </div>
          </div>
        </div>
        
        {/* Highlights Section */}
        {(highlights?.length > 0 || parsedValidationData.keyInsights) && (
          <div className="bg-surface p-8 rounded-lg shadow-card mb-8">
            <h2 className="text-2xl font-bold mb-6 text-primary">Validation Highlights</h2>
            <div className="space-y-4">
              {highlights?.map((highlight, index) => (
                <div key={index} className="p-4 bg-bg rounded-md">
                  <p className="text-primary">{highlight}</p>
                </div>
              ))}
              {!highlights && parsedValidationData.keyInsights && (
                <div className="p-4 bg-bg rounded-md">
                  <p className="text-primary">{parsedValidationData.keyInsights}</p>
                </div>
              )}
            </div>
          </div>
        )}
        
        {/* Business Model Section */}
        {parsedBusinessModelComponents.length > 0 && (
          <div className="bg-surface p-8 rounded-lg shadow-card mb-8">
            <h2 className="text-2xl font-bold mb-6 text-primary">Business Model Components</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {parsedBusinessModelComponents.map((component, index) => (
                <div key={index} className="p-4 bg-bg rounded-md">
                  <h3 className="font-semibold mb-2 text-primary">{component.name}</h3>
                  <p className="text-primary">{component.description}</p>
                  {component.usageExamples && (
                    <p className="text-sm text-primary opacity-80 mt-2">
                      Common in: {component.usageExamples}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
        
        {/* Share Section */}
        <div className="bg-surface p-8 rounded-lg shadow-card">
          <h2 className="text-2xl font-bold mb-6 text-primary">Share This Showcase</h2>
          <div className="flex flex-wrap gap-4">
            <button className="bg-accent text-surface px-6 py-3 rounded-lg hover:opacity-90">
              Share on Farcaster
            </button>
            <button className="bg-primary text-surface px-6 py-3 rounded-lg hover:opacity-90">
              Copy Link
            </button>
            <Link href={`/projects/${projectId}`} className="bg-bg text-primary px-6 py-3 rounded-lg hover:bg-gray-200">
              Back to Project
            </Link>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

