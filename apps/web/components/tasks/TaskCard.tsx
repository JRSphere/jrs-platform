'use client';

import { Card } from '@/components/ui/Card';

type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE';

interface Task {
  id: string;
  title: string;
  status: TaskStatus;
}

export function TaskCard({
  task,
  delayMs,
  moves,
  busy,
  onMove,
  onDelete,
}: {
  task: Task;
  delayMs: number;
  moves: { to: TaskStatus; label: string }[];
  busy: boolean;
  onMove: (to: TaskStatus) => void;
  onDelete: () => void;
}) {
  return (
    <Card title={task.title} delayMs={delayMs}>
      <div className="flex flex-wrap gap-2">
        {moves.map((m) => (
          <button
            key={m.to}
            className="jrs-btn jrs-btn-ghost text-sm"
            disabled={busy}
            onClick={() => onMove(m.to)}
          >
            → {m.label}
          </button>
        ))}
        <button
          className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300 transition hover:bg-red-500/20 disabled:opacity-40"
          disabled={busy}
          onClick={onDelete}
        >
          Delete
        </button>
      </div>
    </Card>
  );
}
