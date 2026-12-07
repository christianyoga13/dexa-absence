import React from 'react';

export function StatCard({
  title,
  value,
  subtitle,
  icon,
}: {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded border border-line bg-paper-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            {title}
          </p>
          <p className="mt-1.5 font-display text-2xl font-semibold tabular-nums text-ink">
            {value}
          </p>
          {subtitle && (
            <p className="mt-1 text-xs text-ink-muted">{subtitle}</p>
          )}
        </div>
        <div className="rounded border border-line bg-paper-low p-2 text-crimson">
          {icon}
        </div>
      </div>
    </div>
  );
}
