import { useEffect, useState } from 'react';
import { Check, Trash2, X } from 'lucide-react';
import { SystemBadge } from '../../components';
import { archiveHabit, toggleHabitCompletion } from '../../db';
import type { Habit } from '../../types';

export interface HabitCardProps {
  habit: Habit;
  isCompleted: boolean;
  today: string;
}

export function HabitCard({ habit, isCompleted, today }: HabitCardProps) {
  const [isToggling, setIsToggling] = useState(false);
  const [isConfirmingArchive, setIsConfirmingArchive] = useState(false);
  const [isArchiving, setIsArchiving] = useState(false);

  // Auto-dismiss archive confirmation after 5s so accidental taps recover cleanly
  useEffect(() => {
    if (!isConfirmingArchive) return;
    const timer = window.setTimeout(() => {
      setIsConfirmingArchive(false);
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [isConfirmingArchive]);

  const handleToggleCompletion = async () => {
    if (isToggling || isArchiving) return;
    setIsToggling(true);
    try {
      await toggleHabitCompletion(habit.id, today);
    } finally {
      setIsToggling(false);
    }
  };

  const handleConfirmArchive = async () => {
    if (isArchiving) return;
    setIsArchiving(true);
    try {
      await archiveHabit(habit.id);
    } finally {
      setIsArchiving(false);
      setIsConfirmingArchive(false);
    }
  };

  return (
    <article
      className={`relative overflow-hidden rounded-xl border transition-all duration-200 ${
        isCompleted
          ? 'border-system-success/55 bg-gradient-to-br from-system-success/[0.09] via-system-surface/95 to-system-surface/95 shadow-[0_0_24px_rgba(16,185,129,0.14)]'
          : 'border-system-border bg-system-surface/95 shadow-[0_8px_28px_rgba(0,0,0,0.4)] hover:border-system-primary/30'
      }`}
    >
      {/* Top Illumination Hairline */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 h-px transition-opacity duration-200 ${
          isCompleted
            ? 'bg-gradient-to-r from-transparent via-system-success/80 to-transparent opacity-100'
            : 'bg-gradient-to-r from-transparent via-system-primary/40 to-transparent opacity-0'
        }`}
      />

      {/* Left Executed Accent Rail */}
      {isCompleted && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-1 bg-system-success shadow-[0_0_12px_#10B981]"
        />
      )}

      <div className="flex items-start gap-3.5 p-4 sm:p-5">
        {/* Primary Touch Target: Complete Action (>= 48x48px) */}
        <button
          type="button"
          onClick={handleToggleCompletion}
          disabled={isToggling}
          aria-pressed={isCompleted}
          aria-label={
            isCompleted
              ? `Undo completion for ${habit.name}`
              : `Complete protocol ${habit.name}`
          }
          className={`mt-0.5 flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-xl border-2 transition-all duration-200 active:scale-90 disabled:opacity-60 ${
            isCompleted
              ? 'border-system-success bg-system-success text-[#0A0A0F] shadow-[0_0_18px_rgba(16,185,129,0.45)]'
              : 'border-system-border bg-system-bg/80 text-slate-500 hover:border-system-primary/65 hover:text-system-primary'
          }`}
        >
          <Check
            aria-hidden="true"
            className={`h-6 w-6 transition-transform duration-200 ${
              isCompleted ? 'scale-105' : 'scale-95'
            }`}
            strokeWidth={isCompleted ? 3 : 2.25}
          />
        </button>

        {/* Protocol Metadata & Title */}
        <div className="min-w-0 flex-1 pt-0.5">
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <SystemBadge variant="neutral">
              {habit.frequency} &bull; {habit.difficulty}
            </SystemBadge>

            {isCompleted && (
              <SystemBadge variant="success" dot>
                EXECUTED
              </SystemBadge>
            )}
          </div>

          <h2
            className={`font-mono text-base leading-snug font-semibold tracking-wide break-words transition-colors duration-200 ${
              isCompleted
                ? 'text-slate-400 line-through decoration-system-success/45'
                : 'text-slate-100'
            }`}
          >
            {habit.name}
          </h2>

          {habit.description && (
            <p
              className={`mt-1.5 font-sans text-sm leading-relaxed break-words transition-colors duration-200 ${
                isCompleted ? 'text-slate-500' : 'text-slate-400'
              }`}
            >
              {habit.description}
            </p>
          )}
        </div>

        {/* Secondary Archive Trigger (>= 44x44px, strictly #EF4444) */}
        {!isConfirmingArchive && (
          <button
            type="button"
            onClick={() => setIsConfirmingArchive(true)}
            aria-label={`Archive protocol ${habit.name}`}
            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-system-destructive/65 transition-colors hover:bg-system-destructive/10 hover:text-system-destructive active:bg-system-destructive/15"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Inline Mobile-Safe Archive Confirmation Bar */}
      {isConfirmingArchive && (
        <div
          role="group"
          aria-label={`Confirm archiving ${habit.name}`}
          className="flex items-center justify-between gap-3 border-t border-system-destructive/25 bg-system-destructive/[0.06] px-4 py-2.5 sm:px-5"
        >
          <span className="font-mono text-xs tracking-wider text-system-destructive uppercase">
            ARCHIVE PROTOCOL?
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsConfirmingArchive(false)}
              disabled={isArchiving}
              className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1 rounded-lg border border-system-border bg-system-bg px-3 font-mono text-xs font-medium tracking-wider text-slate-300 uppercase transition-colors hover:border-slate-600 hover:text-slate-100"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              CANCEL
            </button>

            <button
              type="button"
              onClick={handleConfirmArchive}
              disabled={isArchiving}
              className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-system-destructive/50 bg-system-destructive/15 px-3.5 font-mono text-xs font-semibold tracking-wider text-system-destructive uppercase transition-colors hover:bg-system-destructive/25 active:scale-95 disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              {isArchiving ? 'ARCHIVING...' : 'ARCHIVE'}
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
