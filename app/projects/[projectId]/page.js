'use client';

import { useParams, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import AppShell from '../../../components/AppShell';
import ValidationForm from '../../../components/ValidationForm';
import ShowcaseCard from '../../../components/ShowcaseCard';
import ABTestInput from '../../../components/ABTestInput';
import RemixSelector from '../../../components/RemixSelector';
import Link from 'next/link';

export default function ProjectPage() {
  const { projectId } = useParams();
  const router = useRouter();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Fetch project data
    const fetchProject = async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/projects/${projectId}`);
        
        if (!res.ok) {
          throw new Error('Failed to fetch project data');
        }
        
        const data = await res.json();
        setProject(data);
      } catch (err) {
        console.error(err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    
    fetchProject();
  }, [projectId]);

  const handleUpdateProject = async (updates) => {
    try {
      const res = await fetch('/api/projects', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId,
          updates,
        }),
      });
      
      if (!res.ok) {
        throw new Error('Failed to update project');
      }
      
      // Update local state
      setProject(prev => ({
        ...prev,
        ...updates,
      }));
    } catch (err) {
      console.error(err);
      setError(err.message);
    }
  };

  const handleUpdateValidationData = (newData) => {
    const updatedValidationData = {
      ...project.validationData,
      ...newData,
    };
    
    handleUpdateProject({ validationData: updatedValidationData });
  };

  const handleDeleteProject = async () => {
    if (!confirm('Are you sure you want to delete this project?')) {
      return;
    }
    
    try {
      const res = await fetch(`/api/projects/${projectId}`, {
        method: 'DELETE',
      });
      
      if (!res.ok) {
        throw new Error('Failed to delete project');
      }
      
      router.push('/');
    } catch (err) {
      console.error(err);
      setError(err.message);
    }
  };

  if (loading) {
    return (
      <AppShell>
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

  if (error || !project) {
    return (
      <AppShell>
        <div className="max-w-7xl mx-auto px-6 py-12">
          <h1 className="text-4xl font-bold mb-4 text-primary">Error</h1>
          <p className="text-lg mb-6 text-primary">{error || 'Project not found'}</p>
          <Link href="/" className="bg-accent text-surface px-6 py-3 rounded-lg hover:opacity-90">
            Return Home
          </Link>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-primary">{project.ideaName}</h1>
          <div className="flex gap-4">
            <Link href="/" className="bg-bg text-primary px-4 py-2 rounded-lg hover:bg-gray-200">
              Back to Projects
            </Link>
            <button
              onClick={handleDeleteProject}
              className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600"
            >
              Delete Project
            </button>
          </div>
        </div>
        
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg mb-8">
            {error}
          </div>
        )}
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            {/* Validation Form */}
            <ValidationForm
              data={project.validationData}
              onUpdate={handleUpdateValidationData}
            />
            
            {/* A/B Testing */}
            <ABTestInput
              projectId={projectId}
              onUpdate={handleUpdateProject}
              variant="text"
            />
          </div>
          
          <div className="lg:col-span-1">
            {/* Showcase Card */}
            <ShowcaseCard
              project={project}
              onUpdate={handleUpdateProject}
              variant="detailed"
            />
            
            {/* Business Model Components */}
            <RemixSelector
              projectId={projectId}
              selectedComponents={project.businessModelComponents || []}
              onUpdate={handleUpdateProject}
              variant="pricing"
            />
          </div>
        </div>
      </div>
    </AppShell>
  );
}

