import { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Archive, ArrowLeft, RotateCcw, Trash2, X } from 'lucide-react';
import { CategoryBadge, SystemBadge, SystemEmptyState } from '../../components';
import {
  getArchivedHabits,
  getCategories,
  permanentlyDeleteHabit,
  restoreHabit,
} from '../../db';
import type { Category, Habit } from '../../types';

export interface ArchiveVaultViewProps {
  onBack: () => void;
}

function ArchivedHabitCard({
  habit,
  category = null,
}: {
  habit: Habit;
  category?: Category | null;
}) {
  const [isRestoring, setIsRestoring] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!isConfirmingDelete) return;
    const timer = window.setTimeout(() => {
      setIsConfirmingDelete(false);
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [isConfirmingDelete]);

  const handleRestore = async () => {
    if (isRestoring || isDeleting) return;
    setIsRestoring(true);
    try {
      await restoreHabit(habit.id);
    } finally {
      setIsRestoring(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (isDeleting) return;
    setIsDeleting(true);
    try {
      await permanentlyDeleteHabit(habit.id);
    } finally {
      setIsDeleting(false);
      setIsConfirmingDelete(false);
    }
  };

  const frequencyLabel =
    habit.frequency === 'WEEKLY'
      ? `WEEKLY (${habit.weeklyTarget ?? 1}X)`
      : 'DAILY';

  return (
    <article className="relative overflow-hidden rounded-xl border border-system-border bg-system-surface/95 shadow-[0_8px_28px_rgba(0,0,0,0.4)]">
      <div className="space-y-4 p-4 sm:p-5">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            {category && <CategoryBadge category={category} />}
            <SystemBadge variant="neutral">
              {frequencyLabel} &bull; {habit.difficulty}
            </SystemBadge>
            <SystemBadge variant="neutral">ARCHIVED</SystemBadge>
          </div>

          <h2 className="font-mono text-base leading-snug font-semibold tracking-wide break-words text-slate-200">
            {habit.name}
          </h2>

          {habit.description && (
            <p className="font-sans text-sm leading-relaxed break-words text-slate-400">
              {habit.description}
            </p>
          )}
        </div>

        {/* Action Row: RESTORE (neon cyan) + DELETE (#EF4444) */}
        {!isConfirmingDelete && (
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleRestore}
              disabled={isRestoring}
              className="inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-system-primary/45 bg-system-primary/12 px-4 font-mono text-xs font-bold tracking-wider text-system-primary uppercase shadow-[0_0_16px_rgba(0,229,255,0.1)] transition-all hover:bg-system-primary/20 active:scale-[0.98] disabled:opacity-50 sm:flex-none"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              {isRestoring ? 'RESTORING...' : 'RESTORE'}
            </button>

            <button
              type="button"
              onClick={() => setIsConfirmingDelete(true)}
              disabled={isRestoring}
              className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-system-destructive/35 bg-system-destructive/10 px-4 font-mono text-xs font-semibold tracking-wider text-system-destructive uppercase transition-colors hover:bg-system-destructive/20 active:scale-[0.98] disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              DELETE
            </button>
          </div>
        )}
      </div>

      {/* Inline Mobile-Safe Permanent Delete Confirmation Bar */}
      {isConfirmingDelete && (
        <div
          role="group"
          aria-label={`Confirm permanently deleting ${habit.name}`}
          className="flex flex-wrap items-center justify-between gap-3 border-t border-system-destructive/30 bg-system-destructive/[0.08] px-4 py-3 sm:px-5"
        >
          <span className="font-mono text-xs tracking-wider text-system-destructive uppercase">
            PERMANENTLY DELETE PROTOCOL &amp; LOGS?
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsConfirmingDelete(false)}
              disabled={isDeleting}
              className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1 rounded-lg border border-system-border bg-system-bg px-3 font-mono text-xs font-medium tracking-wider text-slate-300 uppercase transition-colors hover:border-slate-600 hover:text-slate-100"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              CANCEL
            </button>

            <button
              type="button"
              onClick={handleConfirmDelete}
              disabled={isDeleting}
              className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-system-destructive/55 bg-system-destructive/20 px-3.5 font-mono text-xs font-bold tracking-wider text-system-destructive uppercase transition-colors hover:bg-system-destructive/30 active:scale-95 disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              {isDeleting ? 'DELETING...' : 'DELETE'}
            </button>
          </div>
        </div>
      )}
    </article>
  );
}

export function ArchiveVaultView({ onBack }: ArchiveVaultViewProps) {
  const archivedHabits = useLiveQuery(() => getArchivedHabits(), []);
  const categories = useLiveQuery(() => getCategories(), []);
  const list = archivedHabits ?? [];
  const categoriesById = useMemo(
    () => new Map((categories ?? []).map((cat) => [cat.id, cat])),
    [categories],
  );

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="flex min-h-dvh flex-col bg-system-bg md:min-h-0 md:rounded-xl md:border md:border-system-border md:bg-system-surface/70 md:shadow-[0_12px_40px_rgba(0,0,0,0.5)]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 flex min-h-14 items-center justify-between gap-3 border-b border-system-border bg-system-bg/95 px-3 py-2 backdrop-blur-md md:rounded-t-xl md:bg-system-surface/95 md:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to Active Protocols"
            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-transparent text-slate-300 transition-colors hover:border-system-border hover:bg-system-surface hover:text-system-primary active:scale-95"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </button>

          <div className="min-w-0">
            <div className="font-mono text-[10px] tracking-[0.2em] text-slate-400 uppercase">
              SYSTEM // DECOMMISSIONED
            </div>
            <h1 className="truncate font-mono text-base font-bold tracking-wider text-slate-100 uppercase sm:text-lg">
              ARCHIVE VAULT
            </h1>
          </div>
        </div>

        <SystemBadge variant="neutral" className="mr-1 shrink-0">
          {list.length} ARCHIVED
        </SystemBadge>
      </header>

      {/* Vault List */}
      <div className="flex-1 px-4 py-6 sm:px-6 md:p-6">
        {archivedHabits !== undefined && list.length === 0 ? (
          <SystemEmptyState
            code="STATUS // 0x00_VAULT_EMPTY"
            statusMessage="ARCHIVE VAULT EMPTY. NO DECOMMISSIONED PROTOCOLS."
            description="Archived protocols remain stored safely here until restored or permanently deleted."
            icon={<Archive className="h-5 w-5" aria-hidden="true" />}
            accent="none"
          />
        ) : (
          <div className="space-y-3.5">
            {list.map((habit) => (
              <ArchivedHabitCard
                key={habit.id}
                habit={habit}
                category={
                  habit.categoryId
                    ? (categoriesById.get(habit.categoryId) ?? null)
                    : null
                }
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
