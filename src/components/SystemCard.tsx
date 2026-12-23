import type { HTMLAttributes, ReactNode } from 'react';

export type SystemAccent = 'none' | 'primary' | 'secondary' | 'success';

export interface SystemCardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  accent?: SystemAccent;
  hudCorners?: boolean;
}

const ACCENT_TOP_LINE: Record<SystemAccent, string> = {
  none: '',
  primary:
    'before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-gradient-to-r before:from-transparent before:via-system-primary/70 before:to-transparent',
  secondary:
    'before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-gradient-to-r before:from-transparent before:via-system-secondary/70 before:to-transparent',
  success:
    'before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-gradient-to-r before:from-transparent before:via-system-success/70 before:to-transparent',
};

const CORNER_COLOR: Record<SystemAccent, string> = {
  none: 'border-system-primary/40',
  primary: 'border-system-primary/65',
  secondary: 'border-system-secondary/65',
  success: 'border-system-success/65',
};

export function SystemCard({
  children,
  accent = 'none',
  hudCorners = false,
  className = '',
  ...rest
}: SystemCardProps) {
  const cornerTone = CORNER_COLOR[accent];

  return (
    <div
      className={`relative overflow-hidden rounded-lg border border-system-border bg-system-surface/95 shadow-[0_8px_32px_rgba(0,0,0,0.45)] ${ACCENT_TOP_LINE[accent]} ${className}`}
      {...rest}
    >
      {hudCorners && (
        <>
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute top-2 left-2 h-2.5 w-2.5 border-t border-l ${cornerTone}`}
          />
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute top-2 right-2 h-2.5 w-2.5 border-t border-r ${cornerTone}`}
          />
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute bottom-2 left-2 h-2.5 w-2.5 border-b border-l ${cornerTone}`}
          />
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute right-2 bottom-2 h-2.5 w-2.5 border-r border-b ${cornerTone}`}
          />
        </>
      )}
      {children}
    </div>
  );
}
