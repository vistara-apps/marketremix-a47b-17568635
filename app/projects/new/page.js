'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAccount } from 'wagmi';
import AppShell from '../../../components/AppShell';
import Link from 'next/link';

export default function NewProjectPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { address, isConnected } = useAccount();
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [projectName, setProjectName] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [userId, setUserId] = useState(null);

  // Get template ID from URL if provided
  useEffect(() => {
    const templateId = searchParams.get('template');
    if (templateId) {
      setSelectedTemplate(templateId);
    }
  }, [searchParams]);

  // Simulate setting userId from address (or Farcaster later)
  useEffect(() => {
    if (isConnected && !userId) {
      setUserId(address);
    }
  }, [isConnected, address, userId]);

  useEffect(() => {
    // Fetch templates
    const fetchTemplates = async () => {
      try {
        setLoading(true);
        const res = await fetch('/api/templates');
        
        if (!res.ok) {
          throw new Error('Failed to fetch templates');
        }
        
        const data = await res.json();
        setTemplates(data);
        
        // If no template is selected and templates are available, select the first one
        if (!selectedTemplate && data.length > 0) {
          setSelectedTemplate(data[0].templateId);
        }
      } catch (err) {
        console.error(err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    
    fetchTemplates();
  }, [selectedTemplate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!isConnected) {
      setError('Please connect your wallet first');
      return;
    }
    
    if (!projectName) {
      setError('Please enter a project name');
      return;
    }
    
    if (!selectedTemplate) {
      setError('Please select a template');
      return;
    }
    
    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          ideaName: projectName,
          templateId: selectedTemplate,
        }),
      });
      
      if (!res.ok) {
        throw new Error('Failed to create project');
      }
      
      const data = await res.json();
      router.push(`/projects/${data.projectId}`);
    } catch (err) {
      console.error(err);
      setError(err.message);
    }
  };

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-primary">Create New Project</h1>
          <Link href="/" className="bg-bg text-primary px-4 py-2 rounded-lg hover:bg-gray-200">
            Back to Projects
          </Link>
        </div>
        
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg mb-8">
            {error}
          </div>
        )}
        
        {!isConnected ? (
          <div className="bg-surface p-8 rounded-lg shadow-card">
            <h2 className="text-2xl font-bold mb-6 text-primary">Connect Your Wallet</h2>
            <p className="text-primary mb-6">
              Please connect your wallet to create a new project.
            </p>
          </div>
        ) : (
          <div className="bg-surface p-8 rounded-lg shadow-card">
            <h2 className="text-2xl font-bold mb-6 text-primary">Project Details</h2>
            <form onSubmit={handleSubmit}>
              <div className="mb-6">
                <label htmlFor="projectName" className="block mb-2 text-primary font-medium">
                  Project Name
                </label>
                <input
                  id="projectName"
                  type="text"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-accent"
                  placeholder="e.g., My Awesome SaaS Idea"
                />
              </div>
              
              <div className="mb-6">
                <label htmlFor="template" className="block mb-2 text-primary font-medium">
                  Validation Template
                </label>
                {loading ? (
                  <div className="animate-pulse h-10 bg-gray-200 rounded w-full"></div>
                ) : (
                  <select
                    id="template"
                    value={selectedTemplate}
                    onChange={(e) => setSelectedTemplate(e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-accent"
                  >
                    {templates.map((template) => (
                      <option key={template.templateId} value={template.templateId}>
                        {template.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>
              
              {selectedTemplate && templates.length > 0 && (
                <div className="mb-6">
                  <h3 className="font-semibold mb-2 text-primary">Template Sections:</h3>
                  <ul className="list-disc list-inside text-primary">
                    {templates
                      .find((t) => t.templateId === selectedTemplate)
                      ?.sections.map((section, index) => (
                        <li key={index}>{section}</li>
                      ))}
                  </ul>
                </div>
              )}
              
              <button
                type="submit"
                className="bg-accent text-surface px-6 py-3 rounded-lg hover:opacity-90"
                disabled={loading}
              >
                Create Project
              </button>
            </form>
          </div>
        )}
      </div>
    </AppShell>
  );
}

