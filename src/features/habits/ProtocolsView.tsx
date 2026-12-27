import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Archive, History, Layers, Plus, Terminal } from 'lucide-react';
import {
  CategoryManagerModal,
  DomainFilterBar,
  SystemBadge,
  SystemEmptyState,
} from '../../components';
import {
  getActiveHabits,
  getArchivedHabits,
  getCategories,
  getLogsByDate,
  getLogsByDateRange,
} from '../../db';
import type { Habit } from '../../types';
import {
  formatSystemDateLabel,
  getCurrentWeekRange,
  parseLocalDate,
  useTodayDate,
} from './dateUtils';
import { HabitCard } from './HabitCard';

export interface ProtocolsViewProps {
  onOpenAddProtocol: () => void;
  onEditProtocol: (habit: Habit) => void;
  onOpenProtocolDetail: (habit: Habit) => void;
  onOpenHistory: () => void;
  onOpenArchiveVault: () => void;
}

export function ProtocolsView({
  onOpenAddProtocol,
  onEditProtocol,
  onOpenProtocolDetail,
  onOpenHistory,
  onOpenArchiveVault,
}: ProtocolsViewProps) {
  const today = useTodayDate();
  const weekRange = useMemo(
    () => getCurrentWeekRange(parseLocalDate(today)),
    [today],
  );

  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(
    null,
  );
  const [isDomainModalOpen, setIsDomainModalOpen] = useState(false);

  const activeHabits = useLiveQuery(() => getActiveHabits(), []);
  const archivedHabits = useLiveQuery(() => getArchivedHabits(), []);
  const categories = useLiveQuery(() => getCategories(), []);
  const todayLogs = useLiveQuery(() => getLogsByDate(today), [today]);
  const weekLogs = useLiveQuery(
    () => getLogsByDateRange(weekRange.start, weekRange.end),
    [weekRange.start, weekRange.end],
  );

  const categoryList = useMemo(() => categories ?? [], [categories]);
  const categoriesById = useMemo(
    () => new Map(categoryList.map((cat) => [cat.id, cat])),
    [categoryList],
  );

  const effectiveCategoryId =
    selectedCategoryId !== null && categoriesById.has(selectedCategoryId)
      ? selectedCategoryId
      : null;

  const completedTodayIds = useMemo(() => {
    const ids = new Set<number>();
    for (const log of todayLogs ?? []) {
      ids.add(log.habitId);
    }
    return ids;
  }, [todayLogs]);

  const weeklyCountsByHabit = useMemo(() => {
    const counts = new Map<number, number>();
    for (const log of weekLogs ?? []) {
      counts.set(log.habitId, (counts.get(log.habitId) ?? 0) + 1);
    }
    return counts;
  }, [weekLogs]);

  const allActiveHabits = activeHabits ?? [];
  const filteredHabits =
    effectiveCategoryId === null
      ? allActiveHabits
      : allActiveHabits.filter(
          (habit) => habit.categoryId === effectiveCategoryId,
        );

  const archivedCount = archivedHabits?.length ?? 0;
  const totalCount = allActiveHabits.length;
  const visibleTotal = filteredHabits.length;

  const executedCount = filteredHabits.reduce((acc, habit) => {
    if (habit.frequency === 'WEEKLY') {
      const target = habit.weeklyTarget ?? 1;
      const weeklyCount = weeklyCountsByHabit.get(habit.id) ?? 0;
      return acc + (weeklyCount >= target ? 1 : 0);
    }
    return acc + (completedTodayIds.has(habit.id) ? 1 : 0);
  }, 0);

  const allExecuted = visibleTotal > 0 && executedCount === visibleTotal;
  const counterVariant = allExecuted
    ? 'success'
    : executedCount > 0
      ? 'primary'
      : 'neutral';

  return (
    <section aria-labelledby="protocols-heading" className="space-y-5 pb-20">
      {/* Top Dashboard Header */}
      <header className="space-y-3 border-b border-system-border pb-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-1">
            <div className="font-mono text-xs tracking-[0.16em] text-slate-400 uppercase">
              {formatSystemDateLabel(today)}
            </div>
            <h1
              id="protocols-heading"
              className="font-mono text-xl font-bold tracking-wider text-system-primary uppercase drop-shadow-[0_0_12px_rgba(0,229,255,0.22)] sm:text-2xl"
            >
              ACTIVE PROTOCOLS
            </h1>
          </div>

          <SystemBadge
            variant={counterVariant}
            dot={executedCount > 0}
            className="px-2.5 py-1 text-xs"
          >
            {executedCount} / {visibleTotal} EXECUTED
          </SystemBadge>
        </div>

        {/* Utility Action Strip: HISTORY, DOMAINS & ARCHIVE VAULT (>= 44px touch targets) */}
        <div className="flex flex-wrap items-center gap-2 pt-0.5">
          <button
            type="button"
            onClick={onOpenHistory}
            className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg border border-system-border bg-system-surface px-3 font-mono text-[11px] font-medium tracking-wider text-slate-300 uppercase transition-colors hover:border-system-primary/45 hover:text-system-primary active:scale-95"
          >
            <History className="h-3.5 w-3.5" aria-hidden="true" />
            HISTORY
          </button>

          <button
            type="button"
            onClick={() => setIsDomainModalOpen(true)}
            className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg border border-system-border bg-system-surface px-3 font-mono text-[11px] font-medium tracking-wider text-slate-300 uppercase transition-colors hover:border-system-primary/45 hover:text-system-primary active:scale-95"
          >
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            DOMAINS{categoryList.length > 0 ? ` (${categoryList.length})` : ''}
          </button>

          <button
            type="button"
            onClick={onOpenArchiveVault}
            className={`inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg border px-3 font-mono text-[11px] font-medium tracking-wider uppercase transition-colors active:scale-95 ${
              archivedCount > 0
                ? 'border-system-border bg-system-surface text-slate-300 hover:border-system-primary/45 hover:text-system-primary'
                : 'border-system-border/70 bg-system-bg/60 text-slate-500 hover:border-system-border hover:text-slate-300'
            }`}
          >
            <Archive className="h-3.5 w-3.5" aria-hidden="true" />
            ARCHIVE VAULT ({archivedCount})
          </button>
        </div>
      </header>

      {/* Horizontal Domain Filter Bar (shown when >= 1 category exists) */}
      <DomainFilterBar
        categories={categoryList}
        selectedCategoryId={effectiveCategoryId}
        onSelectCategoryId={setSelectedCategoryId}
      />

      {/* Empty States vs Active Habit Cards */}
      {activeHabits !== undefined && totalCount === 0 ? (
        <SystemEmptyState
          code="STATUS // 0x00_IDLE"
          statusMessage="SYSTEM STANDBY. NO ACTIVE PROTOCOLS."
          description="Tap the + action trigger below to initialize your first protocol."
          icon={<Terminal className="h-5 w-5" aria-hidden="true" />}
          accent="primary"
        />
      ) : activeHabits !== undefined && visibleTotal === 0 ? (
        <SystemEmptyState
          code="STATUS // 0x00_FILTER_EMPTY"
          statusMessage="NO ACTIVE PROTOCOLS IN SELECTED DOMAIN."
          description="Switch back to ALL or assign protocols to this domain."
          icon={<Layers className="h-5 w-5" aria-hidden="true" />}
          accent="none"
        />
      ) : (
        <div className="space-y-3.5">
          {filteredHabits.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              category={
                habit.categoryId
                  ? (categoriesById.get(habit.categoryId) ?? null)
                  : null
              }
              today={today}
              isCompletedToday={completedTodayIds.has(habit.id)}
              weeklyCount={weeklyCountsByHabit.get(habit.id) ?? 0}
              onEdit={onEditProtocol}
              onOpenDetail={onOpenProtocolDetail}
            />
          ))}
        </div>
      )}

      {/* Floating Action Button (+) — Safe-Area Aware Above Mobile Bottom Nav */}
      <button
        type="button"
        onClick={onOpenAddProtocol}
        aria-label="Initialize new protocol"
        className="fixed right-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-30 flex h-14 w-14 cursor-pointer items-center justify-center rounded-2xl bg-system-primary text-[#0A0A0F] shadow-[0_0_24px_rgba(0,229,255,0.45)] transition-all duration-150 hover:scale-105 hover:brightness-110 active:scale-95 md:right-8 md:bottom-8"
      >
        <Plus className="h-7 w-7" strokeWidth={2.75} aria-hidden="true" />
      </button>

      {/* Domain / Category Manager Modal */}
      <CategoryManagerModal
        isOpen={isDomainModalOpen}
        onClose={() => setIsDomainModalOpen(false)}
      />
    </section>
  );
}
