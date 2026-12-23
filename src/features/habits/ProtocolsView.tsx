import { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Plus, Terminal } from 'lucide-react';
import { SystemBadge, SystemEmptyState } from '../../components';
import { getActiveHabits, getLogsByDate } from '../../db';
import { formatSystemDateLabel, useTodayDate } from './dateUtils';
import { HabitCard } from './HabitCard';

export interface ProtocolsViewProps {
  onOpenAddProtocol: () => void;
}

export function ProtocolsView({ onOpenAddProtocol }: ProtocolsViewProps) {
  const today = useTodayDate();

  const activeHabits = useLiveQuery(() => getActiveHabits(), []);
  const todayLogs = useLiveQuery(() => getLogsByDate(today), [today]);

  const completedHabitIds = useMemo(() => {
    const ids = new Set<number>();
    for (const log of todayLogs ?? []) {
      ids.add(log.habitId);
    }
    return ids;
  }, [todayLogs]);

  const habits = activeHabits ?? [];
  const totalCount = habits.length;
  const completedCount = habits.reduce(
    (acc, habit) => acc + (completedHabitIds.has(habit.id) ? 1 : 0),
    0,
  );

  const allCompleted = totalCount > 0 && completedCount === totalCount;
  const counterVariant = allCompleted
    ? 'success'
    : completedCount > 0
      ? 'primary'
      : 'neutral';

  return (
    <section aria-labelledby="protocols-heading" className="space-y-6 pb-20">
      {/* Top Dashboard Header */}
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-system-border pb-4">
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
          dot={completedCount > 0}
          className="px-2.5 py-1 text-xs"
        >
          {completedCount} / {totalCount} EXECUTED
        </SystemBadge>
      </header>

      {/* Empty State vs Active Habit Cards */}
      {activeHabits !== undefined && totalCount === 0 ? (
        <SystemEmptyState
          code="STATUS // 0x00_IDLE"
          statusMessage="SYSTEM STANDBY. NO ACTIVE PROTOCOLS."
          description="Tap the + action trigger below to initialize your first protocol."
          icon={<Terminal className="h-5 w-5" aria-hidden="true" />}
          accent="primary"
        />
      ) : (
        <div className="space-y-3.5">
          {habits.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              today={today}
              isCompleted={completedHabitIds.has(habit.id)}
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
    </section>
  );
}
