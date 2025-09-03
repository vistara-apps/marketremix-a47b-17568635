'use client';

import { useState, useEffect } from 'react';

/**
 * Error boundary component to catch and display errors in the UI
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Child components
 * @param {Function} props.fallback - Fallback component to render on error
 * @returns {React.ReactNode} The wrapped children or fallback UI
 */
export default function ErrorBoundary({ children, fallback }) {
  const [error, setError] = useState(null);

  useEffect(() => {
    // Add global error handler
    const errorHandler = (event) => {
      console.error('Unhandled error:', event.error);
      setError(event.error);
    };

    window.addEventListener('error', errorHandler);
    
    return () => {
      window.removeEventListener('error', errorHandler);
    };
  }, []);

  // Reset error state when children change
  useEffect(() => {
    setError(null);
  }, [children]);

  // If there's an error, render the fallback UI
  if (error) {
    return fallback ? fallback(error) : (
      <div className="p-6 bg-red-50 border border-red-200 rounded-lg">
        <h2 className="text-xl font-bold text-red-700 mb-2">Something went wrong</h2>
        <p className="text-red-600 mb-4">{error.message || 'An unexpected error occurred'}</p>
        <button
          onClick={() => setError(null)}
          className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
        >
          Try again
        </button>
      </div>
    );
  }

  // Otherwise, render the children
  return children;
}

/**
 * Default error fallback component
 * @param {Error} error - The error that was caught
 * @returns {React.ReactNode} Error UI
 */
export function DefaultErrorFallback({ error }) {
  return (
    <div className="p-6 bg-red-50 border border-red-200 rounded-lg">
      <h2 className="text-xl font-bold text-red-700 mb-2">Something went wrong</h2>
      <p className="text-red-600 mb-4">{error.message || 'An unexpected error occurred'}</p>
      <button
        onClick={() => window.location.reload()}
        className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
      >
        Reload page
      </button>
    </div>
  );
}

