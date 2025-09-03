'use client';

import { useState } from 'react';

// Hardcoded templates
const templates = [
  {
    templateId: 'interview',
    name: 'User Interview Summary',
    sections: ['Key Insights', 'Quotes', 'Pain Points'],
    schema: { keyInsights: '', quotes: '', painPoints: '' },
  },
  {
    templateId: 'survey',
    name: 'Survey Results Analysis',
    sections: ['Response Rate', 'Key Metrics', 'Trends'],
    schema: { responseRate: '', keyMetrics: '', trends: '' },
  },
  {
    templateId: 'competitor',
    name: 'Competitor Landscape',
    sections: ['Competitors', 'Strengths', 'Weaknesses'],
    schema: { competitors: '', strengths: '', weaknesses: '' },
  },
];

export default function ValidationForm({ projectId, onUpdate, variant = 'interview' }) {
  const template = templates.find(t => t.templateId === variant) || templates[0];
  const [data, setData] = useState(template.schema);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await fetch('/api/projects', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId, updates: { validationData: data } }),
      });
      onUpdate({ validationData: data });
    } catch (err) {
      console.error(err);
    }
  };

  const formClasses = 'p-6 shadow-card rounded-lg bg-surface mb-8 border border-white/10';
  const titleClasses = 'text-2xl font-bold mb-6 text-primary';
  const sectionClasses = 'mb-6';
  const labelClasses = 'block mb-2 text-sm font-medium text-primary';
  const textareaClasses = 'w-full p-3 border border-gray-300 rounded-md focus:outline-none focus: ring-2 focus:ring-accent';
  const submitButtonClasses = 'bg-accent text-surface px-6 py-3 rounded-lg hover:opacity-90';

  return (
    <form onSubmit={handleSubmit} className={formClasses}>
      <h2 className={titleClasses}>{template.name}</h2>
      {template.sections.map(section => (
        <div key={section} className={sectionClasses}>
          <label className={labelClasses}>{section}</label>
          <textarea
            className={textareaClasses}
            value={data[section.toLowerCase().replace(/\s+/g, '')]}
            onChange={e => setData({ ...data, [section.toLowerCase().replace(/\s+/ catégorieg, '')]: e.target.value })}
            rows={4}
          />
        </div>
      ))}
      <button type="submit" className={submitButtonClasses}>
        Save Validation Data
      </button>
    </form>
  );
}
  