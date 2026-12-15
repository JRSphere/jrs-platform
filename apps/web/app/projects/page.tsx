'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { createHttpClient } from '@/lib/api-client/http-client';
import { env } from '@/lib/config/env';
import { TiltCard } from '@/components/ui/TiltCard';
import { Card } from '@/components/ui/Card';
import { CreateProjectForm } from '@/components/projects/CreateProjectForm';
import { ProjectSearch } from '@/components/projects/ProjectSearch';

const api = createHttpClient({ baseURL: env.NEXT_PUBLIC_API_BASE_URL });

interface Project {
  id: string;
  name: string;
  description: string | null;
}

interface ProjectPage {
  items: Project[];
  total: number;
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  const load = useCallback(() => {
    const token = localStorage.getItem('jrs_token');
    if (!token) {
      setError('Sign in first to see your projects.');
      return;
    }
    api
      .get<ProjectPage>('/api/v1/projects', { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => {
        setError(null);
        setProjects(res.data.items);
      })
      .catch(() => setError('Could not load projects. Your session may have expired.'));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const visible = useMemo(() => {
    if (!projects) return null;
    const q = query.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter((p) => p.name.toLowerCase().includes(q));
  }, [projects, query]);

  return (
    <main className="relative mx-auto max-w-5xl space-y-8 px-6 py-16">
      <h1 className="text-3xl font-bold tracking-tight">Projects</h1>

      <CreateProjectForm onCreated={load} />

      <ProjectSearch value={query} onChange={setQuery} />

      {error && <p className="opacity-70">{error}</p>}
      {!error && visible === null && <p className="opacity-70">Loading…</p>}
      {visible?.length === 0 && projects && projects.length > 0 && (
        <p className="opacity-70">No projects match “{query}”.</p>
      )}
      {projects?.length === 0 && (
        <p className="opacity-70">No projects yet. Create your first one above.</p>
      )}

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visible?.map((p, i) => (
          <TiltCard key={p.id}>
            <Link href={`/projects/${p.id}`} className="block no-underline">
              <Card title={p.name} delayMs={i * 60}>
                <p className="text-sm opacity-70">{p.description ?? 'No description'}</p>
              </Card>
            </Link>
          </TiltCard>
        ))}
      </div>
    </main>
  );
}
