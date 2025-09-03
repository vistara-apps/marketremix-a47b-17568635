'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function ProjectList({ userId }) {
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    if (userId) {
      fetch(`/api/projects?userId=${userId}`)
        .then(res => res.json())
        .then(setProjects)
        .catch(err => console.error(err));
    }
  }, [userId]);

  const createProject = async () => {
    const ideaName = prompt('Enter idea name:');
    if (!ideaName) return;

    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, ideaName }),
      });
      const { projectId } = await res.json();
      setProjects([...projects, { projectId, ideaName }]);
    } catch (err) {
      console.error(err);
    }
  };

  const gridClasses = 'grid grid-cols-1 md:grid-cols-2 gap-6';
  const itemClasses = 'p-6 shadow-card rounded-lg bg-surface border border-white/10 hover:shadow-lg transition-shadow';
  const linkClasses = 'text-lg font-semibold text-accent hover:text-primary';
  const createButtonClasses = 'bg-accent text-surface px-6 py-3 rounded-lg mb-8 hover:opacity-90';

  return (
    <div>
      <button onClick={createProject} className={createButtonClasses}>
        Create New Project
      </button>
      <ul className={gridClasses}>
        {projects.map(proj => (
          <li key={proj.projectId} className={itemClasses}>
            <Link href={`/projects/${proj.projectId}`} className={linkClasses}>{proj.ideaName}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
