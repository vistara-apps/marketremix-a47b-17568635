'use client';

import { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import AppShell from '../../components/AppShell';
import Link from 'next/link';

export default function TemplatesPage() {
  const { address, isConnected } = useAccount();
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [newTemplate, setNewTemplate] = useState({
    name: '',
    sections: ['', '', ''],
  });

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
      } catch (err) {
        console.error(err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    
    fetchTemplates();
  }, []);

  const handleAddSection = () => {
    setNewTemplate({
      ...newTemplate,
      sections: [...newTemplate.sections, ''],
    });
  };

  const handleRemoveSection = (index) => {
    const updatedSections = [...newTemplate.sections];
    updatedSections.splice(index, 1);
    setNewTemplate({
      ...newTemplate,
      sections: updatedSections,
    });
  };

  const handleSectionChange = (index, value) => {
    const updatedSections = [...newTemplate.sections];
    updatedSections[index] = value;
    setNewTemplate({
      ...newTemplate,
      sections: updatedSections,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!isConnected) {
      setError('Please connect your wallet first');
      return;
    }
    
    if (!newTemplate.name || newTemplate.sections.some(section => !section)) {
      setError('Please fill in all fields');
      return;
    }
    
    try {
      // Create schema from sections
      const schema = {};
      newTemplate.sections.forEach(section => {
        schema[section.toLowerCase().replace(/\s+/g, '')] = '';
      });
      
      const res = await fetch('/api/templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newTemplate.name,
          sections: newTemplate.sections,
          schema,
        }),
      });
      
      if (!res.ok) {
        throw new Error('Failed to create template');
      }
      
      const data = await res.json();
      setTemplates([...templates, data]);
      setNewTemplate({
        name: '',
        sections: ['', '', ''],
      });
      setError(null);
    } catch (err) {
      console.error(err);
      setError(err.message);
    }
  };

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-primary">Validation Report Templates</h1>
          <Link href="/" className="bg-bg text-primary px-4 py-2 rounded-lg hover:bg-gray-200">
            Back to Home
          </Link>
        </div>
        
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg mb-8">
            {error}
          </div>
        )}
        
        {/* Template List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {loading ? (
            Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="animate-pulse bg-surface p-6 rounded-lg shadow-card">
                <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-2/3 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-1/3 mb-4"></div>
                <div className="h-10 bg-gray-200 rounded"></div>
              </div>
            ))
          ) : (
            templates.map((template) => (
              <div key={template.templateId} className="bg-surface p-6 rounded-lg shadow-card">
                <h2 className="text-xl font-bold mb-4 text-primary">{template.name}</h2>
                <div className="mb-4">
                  <h3 className="font-semibold mb-2 text-primary">Sections:</h3>
                  <ul className="list-disc list-inside text-primary">
                    {template.sections.map((section, index) => (
                      <li key={index}>{section}</li>
                    ))}
                  </ul>
                </div>
                <Link 
                  href={`/projects/new?template=${template.templateId}`}
                  className="block text-center bg-accent text-surface px-4 py-2 rounded-lg hover:opacity-90"
                >
                  Use Template
                </Link>
              </div>
            ))
          )}
        </div>
        
        {/* Create New Template Form */}
        <div className="bg-surface p-8 rounded-lg shadow-card">
          <h2 className="text-2xl font-bold mb-6 text-primary">Create Custom Template</h2>
          <form onSubmit={handleSubmit}>
            <div className="mb-6">
              <label htmlFor="templateName" className="block mb-2 text-primary font-medium">
                Template Name
              </label>
              <input
                id="templateName"
                type="text"
                value={newTemplate.name}
                onChange={(e) => setNewTemplate({ ...newTemplate, name: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-accent"
                placeholder="e.g., Customer Discovery Template"
              />
            </div>
            
            <div className="mb-6">
              <label className="block mb-2 text-primary font-medium">
                Sections
              </label>
              {newTemplate.sections.map((section, index) => (
                <div key={index} className="flex mb-2">
                  <input
                    type="text"
                    value={section}
                    onChange={(e) => handleSectionChange(index, e.target.value)}
                    className="flex-1 p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-accent"
                    placeholder={`Section ${index + 1}`}
                  />
                  {newTemplate.sections.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveSection(index)}
                      className="ml-2 p-3 bg-red-500 text-white rounded-md hover:bg-red-600"
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={handleAddSection}
                className="mt-2 p-2 bg-bg text-primary rounded-md hover:bg-gray-200"
              >
                + Add Section
              </button>
            </div>
            
            <button
              type="submit"
              className="bg-accent text-surface px-6 py-3 rounded-lg hover:opacity-90"
              disabled={!isConnected}
            >
              Create Template
            </button>
          </form>
        </div>
      </div>
    </AppShell>
  );
}

