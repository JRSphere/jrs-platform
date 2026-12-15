'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createHttpClient } from '@/lib/api-client/http-client';
import { getErrorMessage } from '@/lib/api-client/error-message';
import { env } from '@/lib/config/env';
import { Card } from '@/components/ui/Card';

const api = createHttpClient({ baseURL: env.NEXT_PUBLIC_API_BASE_URL });

export function ProjectActions({
  projectId,
  name,
  description,
  onChanged,
}: {
  projectId: string;
  name: string;
  description: string | null;
  onChanged: () => void;
}) {
  const router = useRouter();
  const [editName, setEditName] = useState(name);
  const [editDescription, setEditDescription] = useState(description ?? '');
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function authHeaders() {
    const token = localStorage.getItem('jrs_token');
    return token ? { Authorization: `Bearer ${token}` } : null;
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const headers = authHeaders();
    if (!headers) return setStatus('Sign in first.');
    setBusy(true);
    setStatus(null);
    try {
      await api.patch(
        `/api/v1/projects/${projectId}`,
        { name: editName.trim(), description: editDescription.trim() || null },
        { headers },
      );
      setStatus('Saved.');
      onChanged();
    } catch (error) {
      setStatus(getErrorMessage(error, 'Could not save. Check the name and try again.'));
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    const headers = authHeaders();
    if (!headers) return setStatus('Sign in first.');
    if (!window.confirm(`Delete "${name}" and all its tasks? This cannot be undone.`)) return;
    setBusy(true);
    try {
      await api.delete(`/api/v1/projects/${projectId}`, { headers });
      router.push('/projects');
    } catch {
      setStatus('Could not delete the project.');
      setBusy(false);
    }
  }

  return (
    <Card title="Project settings">
      <form onSubmit={save} className="space-y-3">
        <input
          className="w-full rounded-lg border border-[var(--surface-border)] bg-transparent p-2"
          value={editName}
          onChange={(e) => setEditName(e.target.value)}
          required
          maxLength={255}
        />
        <textarea
          className="w-full rounded-lg border border-[var(--surface-border)] bg-transparent p-2"
          value={editDescription}
          onChange={(e) => setEditDescription(e.target.value)}
          rows={2}
          placeholder="Description (optional)"
        />
        <div className="flex flex-wrap gap-3">
          <button type="submit" className="jrs-btn" disabled={busy || !editName.trim()}>
            Save changes
          </button>
          <button
            type="button"
            onClick={remove}
            disabled={busy}
            className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-2 text-sm text-red-300 transition hover:bg-red-500/20 disabled:opacity-40"
          >
            Delete project
          </button>
        </div>
        {status && <p className="text-sm opacity-80">{status}</p>}
      </form>
    </Card>
  );
}
