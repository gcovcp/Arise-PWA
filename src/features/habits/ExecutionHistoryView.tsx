import { useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowLeft, Check } from 'lucide-react';
import { CategoryBadge, SystemBadge, SystemCard } from '../../components';
import { getAllHabits, getCategories, getLogsByDateRange } from '../../db';
import {
  buildTwelveWeekGrid,
  formatShortDate,
  formatSystemDateLabel,
  useTodayDate,
} from './dateUtils';

export interface ExecutionHistoryViewProps {
  onBack: () => void;
}

const WEEKDAY_LABELS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'] as const;

function getActivityIntensityClass(count: number): string {
  if (count <= 0) {
    return 'border-system-border/80 bg-[#1A1E2B] hover:border-slate-600';
  }
  if (count === 1) {
    return 'border-[#10B981]/45 bg-[#10B981]/30 hover:bg-[#10B981]/40';
  }
  if (count <= 3) {
    return 'border-[#10B981]/75 bg-[#10B981]/65 hover:bg-[#10B981]/75';
  }
  return 'border-[#10B981] bg-[#10B981] shadow-[0_0_10px_rgba(16,185,129,0.42)] hover:brightness-110';
}

export function ExecutionHistoryView({ onBack }: ExecutionHistoryViewProps) {
  const today = useTodayDate();
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const grid = useMemo(() => buildTwelveWeekGrid(today, 12), [today]);

  const allHabits = useLiveQuery(() => getAllHabits(), []);
  const categories = useLiveQuery(() => getCategories(), []);
  const rangeLogs = useLiveQuery(
    () => getLogsByDateRange(grid.startDate, grid.endDate),
    [grid.startDate, grid.endDate],
  );

  const [selectedDate, setSelectedDate] = useState<string>(today);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (el) {
      el.scrollLeft = el.scrollWidth;
    }
  }, []);

  const activeSelectedDate = selectedDate > today ? today : selectedDate;

  const habitsById = useMemo(
    () => new Map((allHabits ?? []).map((habit) => [habit.id, habit])),
    [allHabits],
  );

  const categoriesById = useMemo(
    () => new Map((categories ?? []).map((cat) => [cat.id, cat])),
    [categories],
  );

  const logsByDate = useMemo(() => {
    const map = new Map<string, number[]>();
    for (const log of rangeLogs ?? []) {
      const existing = map.get(log.completedDate);
      if (existing) {
        existing.push(log.habitId);
      } else {
        map.set(log.completedDate, [log.habitId]);
      }
    }
    return map;
  }, [rangeLogs]);

  const total12WeekExecutions = rangeLogs?.length ?? 0;

  const selectedDayProtocols = useMemo(() => {
    const selectedHabitIds = logsByDate.get(activeSelectedDate) ?? [];
    return selectedHabitIds.map((habitId) => {
      const habit = habitsById.get(habitId);
      return {
        habitId,
        habit: habit ?? null,
        category:
          habit?.categoryId != null
            ? (categoriesById.get(habit.categoryId) ?? null)
            : null,
      };
    });
  }, [activeSelectedDate, logsByDate, habitsById, categoriesById]);

  return (
    <div className="flex min-h-dvh flex-col bg-system-bg md:min-h-0 md:rounded-xl md:border md:border-system-border md:bg-system-surface/70 md:shadow-[0_12px_40px_rgba(0,0,0,0.5)]">
      {/* Sticky Top Bar */}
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
            <div className="font-mono text-[10px] tracking-[0.2em] text-system-primary/80 uppercase">
              12-WEEK ACTIVITY LOG
            </div>
            <h1 className="truncate font-mono text-base font-bold tracking-wider text-slate-100 uppercase sm:text-lg">
              SYSTEM // HISTORY
            </h1>
          </div>
        </div>

        <SystemBadge variant="success" className="mr-1 shrink-0">
          {total12WeekExecutions} LOGGED
        </SystemBadge>
      </header>

      {/* Main Content */}
      <div className="flex-1 space-y-5 px-4 py-6 sm:px-6 md:p-6">
        {/* Global 12-Week Activity Heatmap */}
        <SystemCard accent="primary" className="space-y-4 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-mono text-xs font-bold tracking-wider text-slate-200 uppercase sm:text-sm">
                SYSTEM ACTIVITY HEATMAP
              </h2>
              <p className="mt-0.5 font-sans text-xs text-slate-400">
                Tap any date tile to inspect executed protocols for that day.
              </p>
            </div>

            {/* 4-Step Intensity Legend: 0, 1, 2-3, 4+ */}
            <div className="flex items-center gap-2 font-mono text-[10px] tracking-wider text-slate-400 uppercase">
              <span className="inline-flex items-center gap-1">
                <span
                  aria-hidden="true"
                  className="h-3 w-3 rounded-sm border border-system-border/80 bg-[#1A1E2B]"
                />
                0
              </span>
              <span className="inline-flex items-center gap-1">
                <span
                  aria-hidden="true"
                  className="h-3 w-3 rounded-sm border border-[#10B981]/45 bg-[#10B981]/30"
                />
                1
              </span>
              <span className="inline-flex items-center gap-1">
                <span
                  aria-hidden="true"
                  className="h-3 w-3 rounded-sm border border-[#10B981]/75 bg-[#10B981]/65"
                />
                2&ndash;3
              </span>
              <span className="inline-flex items-center gap-1">
                <span
                  aria-hidden="true"
                  className="h-3 w-3 rounded-sm border border-[#10B981] bg-[#10B981] shadow-[0_0_6px_rgba(16,185,129,0.45)]"
                />
                4+
              </span>
            </div>
          </div>

          {/* Horizontally Scrollable 7x12 Matrix */}
          <div
            ref={scrollContainerRef}
            className="no-scrollbar -mx-1 overflow-x-auto px-1 py-1"
          >
            <div className="inline-flex min-w-full gap-2">
              {/* Mon-Sun Row Labels */}
              <div className="flex shrink-0 flex-col justify-between pt-5 pb-0.5">
                {WEEKDAY_LABELS.map((dayLabel, idx) => (
                  <span
                    key={dayLabel}
                    className={`flex h-7 items-center font-mono text-[10px] tracking-wider text-slate-500 sm:h-8 ${
                      idx % 2 === 1 ? 'opacity-70' : ''
                    }`}
                  >
                    {dayLabel}
                  </span>
                ))}
              </div>

              {/* 12 Week Columns */}
              <div className="flex flex-1 justify-between gap-1.5">
                {grid.weeks.map((week) => (
                  <div
                    key={week.mondayDate}
                    className="flex flex-col items-center gap-1.5"
                  >
                    <span className="h-3.5 font-mono text-[10px] leading-none tracking-wider text-slate-500 uppercase">
                      {week.monthLabel ?? ''}
                    </span>

                    {week.days.map((cell) => {
                      const dayCount = logsByDate.get(cell.date)?.length ?? 0;
                      const isSelected = activeSelectedDate === cell.date;

                      return (
                        <button
                          key={cell.date}
                          type="button"
                          disabled={cell.isFuture}
                          onClick={() => setSelectedDate(cell.date)}
                          title={`${formatShortDate(cell.date)} — ${dayCount} EXECUTED`}
                          aria-label={`${formatShortDate(cell.date)}: ${dayCount} protocols executed`}
                          aria-pressed={isSelected}
                          className={`h-7 w-7 rounded-md border transition-all sm:h-8 sm:w-8 ${
                            cell.isFuture
                              ? 'cursor-not-allowed border-system-border/35 bg-system-bg/40 opacity-30'
                              : `cursor-pointer ${getActivityIntensityClass(dayCount)}`
                          } ${
                            isSelected
                              ? 'ring-2 ring-system-primary ring-offset-2 ring-offset-system-surface'
                              : cell.isToday
                                ? 'ring-1 ring-system-primary/55'
                                : ''
                          }`}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </SystemCard>

        {/* Selected Date Breakdown */}
        <SystemCard className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-system-border px-4 py-3.5 sm:px-5">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold tracking-wider text-slate-100 uppercase sm:text-sm">
                {formatSystemDateLabel(activeSelectedDate)}
              </span>
              {activeSelectedDate === today && (
                <SystemBadge variant="primary">TODAY</SystemBadge>
              )}
            </div>

            <SystemBadge
              variant={selectedDayProtocols.length > 0 ? 'success' : 'neutral'}
              dot={selectedDayProtocols.length > 0}
            >
              {selectedDayProtocols.length} EXECUTED
            </SystemBadge>
          </div>

          {selectedDayProtocols.length === 0 ? (
            <div className="px-4 py-10 text-center font-mono text-xs tracking-wider text-slate-500 uppercase sm:px-5">
              NO PROTOCOLS LOGGED ON {formatShortDate(activeSelectedDate)}.
            </div>
          ) : (
            <ul className="divide-y divide-system-border">
              {selectedDayProtocols.map(({ habitId, habit, category }) => (
                <li
                  key={habitId}
                  className="flex items-start gap-3 px-4 py-3.5 sm:px-5"
                >
                  <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-system-success/45 bg-system-success/15 text-system-success">
                    <Check
                      className="h-4 w-4"
                      strokeWidth={2.75}
                      aria-hidden="true"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex flex-wrap items-center gap-1.5">
                      {category && <CategoryBadge category={category} />}
                      {habit && (
                        <SystemBadge variant="neutral">
                          {habit.frequency === 'WEEKLY'
                            ? `WEEKLY (${habit.weeklyTarget ?? 1}X)`
                            : 'DAILY'}{' '}
                          &bull; {habit.difficulty}
                        </SystemBadge>
                      )}
                      {habit?.isArchived && (
                        <SystemBadge variant="neutral">ARCHIVED</SystemBadge>
                      )}
                    </div>

                    <div className="font-mono text-sm font-semibold tracking-wide break-words text-slate-100">
                      {habit ? habit.name : `PROTOCOL #${habitId}`}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </SystemCard>
      </div>
    </div>
  );
}
