import { useEffect, useState } from 'react';
import { Check, ChevronRight, Pencil, Trash2, X } from 'lucide-react';
import { CategoryBadge, SystemBadge } from '../../components';
import { archiveHabit, toggleHabitCompletion } from '../../db';
import type { Category, Habit } from '../../types';

export interface HabitCardProps {
  habit: Habit;
  category?: Category | null;
  today: string;
  isCompletedToday: boolean;
  weeklyCount: number;
  onEdit: (habit: Habit) => void;
  onOpenDetail: (habit: Habit) => void;
}

export function HabitCard({
  habit,
  category = null,
  today,
  isCompletedToday,
  weeklyCount,
  onEdit,
  onOpenDetail,
}: HabitCardProps) {
  const [isToggling, setIsToggling] = useState(false);
  const [isConfirmingArchive, setIsConfirmingArchive] = useState(false);
  const [isArchiving, setIsArchiving] = useState(false);

  const isWeekly = habit.frequency === 'WEEKLY';
  const weeklyTarget = isWeekly ? (habit.weeklyTarget ?? 1) : 1;
  const isExecuted = isWeekly
    ? weeklyCount >= weeklyTarget
    : isCompletedToday;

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

  const checkButtonClass =
    isExecuted && isCompletedToday
      ? 'border-system-success bg-system-success text-[#0A0A0F] shadow-[0_0_18px_rgba(16,185,129,0.45)]'
      : isExecuted && !isCompletedToday
        ? 'border-system-success/65 bg-system-success/15 text-system-success shadow-[0_0_14px_rgba(16,185,129,0.2)] hover:bg-system-success/25'
        : isCompletedToday
          ? 'border-system-primary bg-system-primary/18 text-system-primary shadow-[0_0_16px_rgba(0,229,255,0.28)]'
          : 'border-white/[0.1] bg-system-bg/80 text-slate-500 hover:border-system-primary/65 hover:text-system-primary';

  return (
    <article
      onClick={() => {
        if (!isConfirmingArchive) {
          onOpenDetail(habit);
        }
      }}
      className={`group relative cursor-pointer overflow-hidden rounded-xl border backdrop-blur-md transition-all duration-200 ${
        !isConfirmingArchive ? 'active:scale-[0.985]' : ''
      } ${
        isExecuted
          ? 'border-emerald-400/40 border-l-2 border-l-emerald-400 bg-gradient-to-br from-system-success/[0.1] via-[#0F131F]/85 to-[#0F131F]/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_0_24px_rgba(16,185,129,0.14)]'
          : 'border-white/[0.08] bg-[#0F131F]/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_8px_28px_rgba(0,0,0,0.44)] hover:border-system-primary/35 hover:bg-[#131827]/85'
      }`}
    >
      {/* Top Illumination Hairline */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 h-px transition-opacity duration-200 ${
          isExecuted
            ? 'bg-gradient-to-r from-transparent via-system-success/80 to-transparent opacity-100'
            : isCompletedToday
              ? 'bg-gradient-to-r from-transparent via-system-primary/65 to-transparent opacity-100'
              : 'bg-gradient-to-r from-transparent via-system-primary/40 to-transparent opacity-0 group-hover:opacity-100'
        }`}
      />

      <div className="flex items-start gap-3 p-4 sm:gap-3.5 sm:p-5">
        {/* Primary Touch Target: Complete Action for Today (>= 48x48px) */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            void handleToggleCompletion();
          }}
          disabled={isToggling}
          aria-pressed={isCompletedToday}
          aria-label={
            isCompletedToday
              ? `Undo today's completion for ${habit.name}`
              : `Log today's completion for ${habit.name}`
          }
          className={`mt-0.5 flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-xl border-2 transition-all duration-200 active:scale-90 disabled:opacity-60 ${checkButtonClass}`}
        >
          <Check
            aria-hidden="true"
            className={`h-6 w-6 transition-transform duration-200 ${
              isCompletedToday || isExecuted ? 'scale-105' : 'scale-95'
            }`}
            strokeWidth={isCompletedToday ? 3 : 2.25}
          />
        </button>

        {/* Tappable Main Content Area (opens ProtocolDetailView) */}
        <div className="min-w-0 flex-1 pt-0.5">
          <div className="mb-1.5 flex flex-wrap items-center gap-1.5 sm:gap-2">
            {category && <CategoryBadge category={category} />}

            <SystemBadge variant="neutral">
              {habit.frequency} &bull; {habit.difficulty}
            </SystemBadge>

            {isWeekly && (
              <SystemBadge
                variant={
                  isExecuted
                    ? 'success'
                    : weeklyCount > 0
                      ? 'primary'
                      : 'neutral'
                }
              >
                {weeklyCount} / {weeklyTarget} THIS WEEK
              </SystemBadge>
            )}

            {isExecuted && (
              <SystemBadge variant="success" dot>
                EXECUTED
              </SystemBadge>
            )}

            {isWeekly && isCompletedToday && (
              <SystemBadge
                variant={isExecuted ? 'success' : 'primary'}
                dot={!isExecuted}
              >
                TODAY LOGGED
              </SystemBadge>
            )}
          </div>

          <h2 className="font-mono text-base leading-snug font-semibold tracking-wide break-words">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenDetail(habit);
              }}
              className={`inline-flex max-w-full cursor-pointer items-center gap-1 text-left transition-colors duration-200 focus:outline-none focus-visible:underline ${
                isExecuted
                  ? 'text-slate-400 line-through decoration-system-success/45'
                  : 'text-slate-100 group-hover:text-system-primary'
              }`}
            >
              <span className="break-words">{habit.name}</span>
              <ChevronRight
                aria-hidden="true"
                className="h-4 w-4 shrink-0 text-slate-500 transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-system-primary"
              />
            </button>
          </h2>

          {habit.description && (
            <p
              className={`mt-1.5 font-sans text-sm leading-relaxed break-words transition-colors duration-200 ${
                isExecuted ? 'text-slate-500' : 'text-slate-400'
              }`}
            >
              {habit.description}
            </p>
          )}
        </div>

        {/* Secondary Edit & Archive Triggers (>= 44x44px each) */}
        {!isConfirmingArchive && (
          <div className="-mr-1 flex shrink-0 items-center">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onEdit(habit);
              }}
              aria-label={`Edit protocol ${habit.name}`}
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-system-primary/10 hover:text-system-primary active:bg-system-primary/15"
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsConfirmingArchive(true);
              }}
              aria-label={`Archive protocol ${habit.name}`}
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg text-system-destructive/65 transition-colors hover:bg-system-destructive/10 hover:text-system-destructive active:bg-system-destructive/15"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {/* Inline Mobile-Safe Archive Confirmation Bar */}
      {isConfirmingArchive && (
        <div
          role="group"
          aria-label={`Confirm archiving ${habit.name}`}
          onClick={(e) => e.stopPropagation()}
          className="flex items-center justify-between gap-3 border-t border-system-destructive/25 bg-system-destructive/[0.06] px-4 py-2.5 sm:px-5"
        >
          <span className="font-mono text-xs tracking-wider text-system-destructive uppercase">
            ARCHIVE PROTOCOL?
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsConfirmingArchive(false);
              }}
              disabled={isArchiving}
              className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1 rounded-lg border border-white/[0.08] bg-system-bg px-3 font-mono text-xs font-medium tracking-wider text-slate-300 uppercase transition-colors hover:border-slate-600 hover:text-slate-100"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              CANCEL
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                void handleConfirmArchive();
              }}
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
