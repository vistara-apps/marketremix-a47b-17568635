'use client';

import { useParams } from 'next/navigation';
import { useState, useEffect } from 'react';
import AppShell from '../../components/AppShell';
import ValidationForm from '../../components/ValidationForm';
import ShowcaseCard from '../../components/ShowcaseCard';
import ABTestInput from '../../components/ABTestInput';
import RemixSelector from '../../components/RemixSelector';

export default function ProjectPage() {
  const { projectId } = useParams();
  const [project, setProject] = useState(null);

  useEffect(() => {
    // Fetch project from API
    fetch(`/api/projects/${projectId}`)
      .then(res => res.json())
      .then(data => setProject(data))
      .catch(err => console.error(err));
  }, [projectId]);

  if (!project) return <div>Loading...</div>;

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto px-6">
        <h1 className="text-4xl font-bold mb-8">{project.ideaName}</h1>
        <ValidationForm projectId={projectId} onUpdate={setProject} />
        <ShowcaseCard project={project} />
        <ABTestInput projectId={projectId} onUpdate={setProject} />
        <RemixSelector projectId={projectId} onUpdate={setProject} />
      </div>
    </AppShell>
  );
}
  