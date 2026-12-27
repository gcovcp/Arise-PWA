import type { ReactNode } from 'react';
import { SystemCard, type SystemAccent } from './SystemCard';

export interface SystemEmptyStateProps {
  code: string;
  statusMessage: string;
  description?: string;
  icon?: ReactNode;
  accent?: SystemAccent;
  action?: ReactNode;
}

export function SystemEmptyState({
  code,
  statusMessage,
  description,
  icon,
  accent = 'primary',
  action,
}: SystemEmptyStateProps) {
  const accentRingClass =
    accent === 'secondary'
      ? 'border-system-secondary/30 bg-system-secondary/10 text-system-secondary shadow-[0_0_24px_rgba(168,85,247,0.14)]'
      : 'border-system-primary/30 bg-system-primary/10 text-system-primary shadow-[0_0_24px_rgba(0,229,255,0.14)]';

  return (
    <SystemCard
      accent={accent}
      hudCorners
      className="px-6 py-14 sm:px-10 sm:py-20"
    >
      <div className="mx-auto flex max-w-md flex-col items-center text-center">
        {icon && (
          <div
            className={`mb-5 flex h-12 w-12 items-center justify-center rounded-xl border ${accentRingClass}`}
          >
            {icon}
          </div>
        )}

        <span className="mb-2 font-mono text-[11px] tracking-[0.2em] text-slate-500 uppercase">
          {code}
        </span>

        <p
          role="status"
          className="font-mono text-sm font-semibold tracking-wider text-slate-100 sm:text-base"
        >
          {statusMessage}
        </p>

        {description && (
          <p className="mt-3 font-sans text-sm leading-relaxed text-slate-400">
            {description}
          </p>
        )}

        {action && <div className="mt-6">{action}</div>}
      </div>
    </SystemCard>
  );
}
