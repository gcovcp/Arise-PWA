import type { ReactNode } from 'react';

/**
 * Badge variants aligned with the Arise design system.
 * Note: 'destructive' (#EF4444) is strictly reserved for explicit delete/archive
 * confirmations and must NEVER be used to represent missed days.
 */
export type SystemBadgeVariant =
  | 'neutral'
  | 'primary'
  | 'milestone'
  | 'success'
  | 'destructive';

export interface SystemBadgeProps {
  children: ReactNode;
  variant?: SystemBadgeVariant;
  dot?: boolean;
  className?: string;
}

const VARIANT_CLASSES: Record<SystemBadgeVariant, string> = {
  neutral: 'border-system-border bg-system-bg/70 text-slate-400',
  primary:
    'border-system-primary/30 bg-system-primary/10 text-system-primary shadow-[0_0_12px_rgba(0,229,255,0.08)]',
  milestone:
    'border-system-secondary/30 bg-system-secondary/10 text-system-secondary shadow-[0_0_12px_rgba(168,85,247,0.08)]',
  success:
    'border-system-success/30 bg-system-success/10 text-system-success shadow-[0_0_12px_rgba(16,185,129,0.08)]',
  destructive:
    'border-system-destructive/30 bg-system-destructive/10 text-system-destructive',
};

const DOT_CLASSES: Record<SystemBadgeVariant, string> = {
  neutral: 'bg-slate-500',
  primary: 'bg-system-primary shadow-[0_0_6px_#00E5FF]',
  milestone: 'bg-system-secondary shadow-[0_0_6px_#A855F7]',
  success: 'bg-system-success shadow-[0_0_6px_#10B981]',
  destructive: 'bg-system-destructive',
};

export function SystemBadge({
  children,
  variant = 'neutral',
  dot = false,
  className = '',
}: SystemBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 font-mono text-[11px] font-medium tracking-wider uppercase ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {dot && (
        <span
          aria-hidden="true"
          className={`h-1.5 w-1.5 rounded-full ${DOT_CLASSES[variant]}`}
        />
      )}
      {children}
    </span>
  );
}
