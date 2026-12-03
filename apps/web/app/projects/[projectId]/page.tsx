"use client";

import { use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { createHttpClient } from "@/lib/api-client/http-client";
import { env } from "@/lib/config/env";
import { AddTaskForm } from "@/components/tasks/AddTaskForm";
import { TaskCard } from "@/components/tasks/TaskCard";
import { ProjectActions } from "@/components/projects/ProjectActions";

const api = createHttpClient({ baseURL: env.NEXT_PUBLIC_API_BASE_URL });

type TaskStatus = "TODO" | "IN_PROGRESS" | "DONE";

interface Task {
  id: string;
  title: string;
  status: TaskStatus;
}

interface TaskPage {
  items: Task[];
  total: number;
}

interface Project {
  id: string;
  name: string;
  description: string | null;
}

const nextStatuses: Record<TaskStatus, TaskStatus[]> = {
  TODO: ["IN_PROGRESS"],
  IN_PROGRESS: ["TODO", "DONE"],
  DONE: ["IN_PROGRESS"],
};

const labels: Record<TaskStatus, string> = {
  TODO: "To do",
  IN_PROGRESS: "In progress",
  DONE: "Done",
};

const columns: TaskStatus[] = ["TODO", "IN_PROGRESS", "DONE"];

function authHeaders(): Record<string, string> | null {
  const token = localStorage.getItem("jrs_token");
  return token ? { Authorization: `Bearer ${token}` } : null;
}

export default function ProjectTasksPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = use(params);
  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(() => {
    const headers = authHeaders();
    if (!headers) {
      setError("Sign in first.");
      return;
    }
    api
      .get<TaskPage>(`/api/v1/projects/${projectId}/tasks`, {
        headers,
        params: { page: 1, limit: 50 },
      })
      .then((res) => {
        setError(null);
        setTasks(res.data.items);
      })
      .catch(() => setError("Could not load tasks. Your session may have expired."));

    api
      .get<{ items: Project[] }>("/api/v1/projects", { headers })
      .then((res) => setProject(res.data.items.find((p) => p.id === projectId) ?? null))
      .catch(() => setProject(null));
  }, [projectId]);

  useEffect(() => {
    load();
  }, [load]);

  async function move(task: Task, to: TaskStatus) {
    const headers = authHeaders();
    if (!headers) return;
    setBusyId(task.id);
    setError(null);
    try {
      await api.patch(`/api/v1/tasks/${task.id}/status`, { status: to }, { headers });
      setTasks((prev) => prev?.map((t) => (t.id === task.id ? { ...t, status: to } : t)) ?? null);
    } catch {
      setError(`Could not move "${task.title}" to ${labels[to]}.`);
    } finally {
      setBusyId(null);
    }
  }

  async function remove(task: Task) {
    const headers = authHeaders();
    if (!headers) return;
    if (!window.confirm(`Delete the task "${task.title}"?`)) return;
    setBusyId(task.id);
    setError(null);
    try {
      await api.delete(`/api/v1/tasks/${task.id}`, { headers });
      setTasks((prev) => prev?.filter((t) => t.id !== task.id) ?? null);
    } catch {
      setError(`Could not delete "${task.title}".`);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <main className="relative mx-auto max-w-5xl space-y-8 px-6 py-16">
      <Link href="/projects" className="text-sm opacity-70 no-underline hover:opacity-100">
        ← Back to projects
      </Link>
      <h1 className="text-3xl font-bold tracking-tight">{project?.name ?? "Tasks"}</h1>

      {project && (
        <ProjectActions
          projectId={projectId}
          name={project.name}
          description={project.description}
          onChanged={load}
        />
      )}

      <AddTaskForm projectId={projectId} onCreated={load} />

      {error && <p className="text-sm text-red-400">{error}</p>}
      {!error && tasks === null && <p className="opacity-70">Loading…</p>}
      {tasks?.length === 0 && <p className="opacity-70">No tasks yet. Add the first one above.</p>}

      <div className="grid gap-6 md:grid-cols-3">
        {columns.map((status) => {
          const inColumn = tasks?.filter((t) => t.status === status) ?? [];
          return (
            <section key={status} className="space-y-4">
              <h2 className="text-sm font-semibold uppercase tracking-widest opacity-70">
                {labels[status]} ({inColumn.length})
              </h2>
              {inColumn.map((task, i) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  delayMs={i * 60}
                  busy={busyId === task.id}
                  moves={nextStatuses[status].map((to) => ({ to, label: labels[to] }))}
                  onMove={(to) => move(task, to)}
                  onDelete={() => remove(task)}
                />
              ))}
            </section>
          );
        })}
      </div>
    </main>
  );
}