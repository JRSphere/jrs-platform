'use client';

export function ProjectSearch({
  value,
  onChange,
}: {
  value: string;
  onChange: (next: string) => void;
}) {
  return (
    <input
      type="search"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Search projects by name…"
      aria-label="Search projects"
      className="w-full rounded-lg border border-[var(--surface-border)] bg-transparent p-3 transition focus:border-[var(--accent)] focus:outline-none"
    />
  );
}
