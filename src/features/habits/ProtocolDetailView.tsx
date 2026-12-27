import { useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowLeft, Pencil, Plus, X } from 'lucide-react';
import { CategoryBadge, SystemBadge, SystemCard } from '../../components';
import {
  getCategories,
  getHabitById,
  getLogsByHabitId,
  toggleHabitCompletion,
} from '../../db';
import type { Habit } from '../../types';
import {
  buildTwelveWeekGrid,
  formatShortDate,
  getCurrentWeekRange,
  getLastNDays,
  parseLocalDate,
  useTodayDate,
} from './dateUtils';

export interface ProtocolDetailViewProps {
  initialHabit: Habit;
  onBack: () => void;
  onEdit: (habit: Habit) => void;
}

const WEEKDAY_LABELS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'] as const;

export function ProtocolDetailView({
  initialHabit,
  onBack,
  onEdit,
}: ProtocolDetailViewProps) {
  const today = useTodayDate();
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const liveHabit = useLiveQuery(
    () => getHabitById(initialHabit.id),
    [initialHabit.id],
  );
  const habit = liveHabit ?? initialHabit;

  const categories = useLiveQuery(() => getCategories(), []);
  const habitLogs = useLiveQuery(
    () => getLogsByHabitId(initialHabit.id),
    [initialHabit.id],
  );

  const [selectedDate, setSelectedDate] = useState<string>(today);
  const [isTogglingDate, setIsTogglingDate] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Scroll 12-week grid to most recent week on narrow viewports
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (el) {
      el.scrollLeft = el.scrollWidth;
    }
  }, []);

  const activeSelectedDate = selectedDate > today ? today : selectedDate;

  const category = useMemo(() => {
    if (!habit.categoryId || !categories) return null;
    return categories.find((cat) => cat.id === habit.categoryId) ?? null;
  }, [habit.categoryId, categories]);

  const completedDatesSet = useMemo(() => {
    const set = new Set<string>();
    for (const log of habitLogs ?? []) {
      set.add(log.completedDate);
    }
    return set;
  }, [habitLogs]);

  const isWeekly = habit.frequency === 'WEEKLY';
  const weeklyTarget = isWeekly ? (habit.weeklyTarget ?? 1) : 1;

  const { totalExecutions, rate30Day, thisWeekDisplay } = useMemo(() => {
    const total = completedDatesSet.size;
    const todayDateObj = parseLocalDate(today);

    let rate = 0;
    if (isWeekly) {
      const last28 = getLastNDays(28, todayDateObj);
      const logsIn28Days = last28.reduce(
        (acc, d) => acc + (completedDatesSet.has(d) ? 1 : 0),
        0,
      );
      rate = Math.min(
        100,
        Math.round((logsIn28Days / (4 * weeklyTarget)) * 100),
      );
    } else {
      const last30 = getLastNDays(30, todayDateObj);
      const logsIn30Days = last30.reduce(
        (acc, d) => acc + (completedDatesSet.has(d) ? 1 : 0),
        0,
      );
      rate = Math.min(100, Math.round((logsIn30Days / 30) * 100));
    }

    const weekRange = getCurrentWeekRange(todayDateObj);
    let currentWeekCount = 0;
    for (const dateStr of completedDatesSet) {
      if (dateStr >= weekRange.start && dateStr <= weekRange.end) {
        currentWeekCount += 1;
      }
    }

    const weekDisplay = isWeekly
      ? `${currentWeekCount} / ${weeklyTarget}`
      : `${currentWeekCount}`;

    return {
      totalExecutions: total,
      rate30Day: rate,
      thisWeekDisplay: weekDisplay,
    };
  }, [completedDatesSet, isWeekly, today, weeklyTarget]);

  const grid = useMemo(() => buildTwelveWeekGrid(today, 12), [today]);
  const isSelectedDateLogged = completedDatesSet.has(activeSelectedDate);

  const handleToggleSelectedDate = async () => {
    if (isTogglingDate || activeSelectedDate > today) return;
    setIsTogglingDate(true);
    try {
      await toggleHabitCompletion(habit.id, activeSelectedDate);
    } finally {
      setIsTogglingDate(false);
    }
  };

  const frequencyLabel = isWeekly
    ? `WEEKLY (${weeklyTarget}X)`
    : 'DAILY';

  return (
    <div className="flex min-h-dvh flex-col bg-system-bg md:min-h-0 md:rounded-xl md:border md:border-system-border md:bg-system-surface/70 md:shadow-[0_12px_40px_rgba(0,0,0,0.5)]">
      {/* Sticky Top Bar */}
      <header className="sticky top-0 z-30 flex min-h-14 items-center justify-between gap-2 border-b border-system-border bg-system-bg/95 px-3 py-2 backdrop-blur-md md:rounded-t-xl md:bg-system-surface/95 md:px-6">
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
              SYSTEM // CONSISTENCY LOG
            </div>
            <h1 className="truncate font-mono text-base font-bold tracking-wider text-slate-100 uppercase sm:text-lg">
              PROTOCOL // TELEMETRY
            </h1>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onEdit(habit)}
          aria-label={`Edit protocol ${habit.name}`}
          className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-transparent text-slate-300 transition-colors hover:border-system-border hover:bg-system-surface hover:text-system-primary active:scale-95"
        >
          <Pencil className="h-4 w-4" aria-hidden="true" />
        </button>
      </header>

      {/* Main Content */}
      <div className="flex-1 space-y-5 px-4 py-6 sm:px-6 md:p-6">
        {/* Protocol Summary Card */}
        <SystemCard accent="primary" className="p-4 sm:p-5">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            {category && <CategoryBadge category={category} />}
            <SystemBadge variant="neutral">
              {frequencyLabel} &bull; {habit.difficulty}
            </SystemBadge>
            {habit.isArchived && (
              <SystemBadge variant="neutral">ARCHIVED</SystemBadge>
            )}
          </div>

          <h2 className="font-mono text-lg leading-snug font-bold tracking-wide break-words text-slate-100 sm:text-xl">
            {habit.name}
          </h2>

          {habit.description && (
            <p className="mt-2 font-sans text-sm leading-relaxed break-words whitespace-pre-line text-slate-300">
              {habit.description}
            </p>
          )}
        </SystemCard>

        {/* Zero-Guilt Metrics Strip */}
        <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
          <SystemCard className="p-3 sm:p-4">
            <div className="font-mono text-[10px] tracking-wider text-slate-400 uppercase">
              TOTAL EXECUTIONS
            </div>
            <div className="mt-1.5 font-mono text-xl font-bold text-slate-100 sm:text-2xl">
              {totalExecutions}
            </div>
          </SystemCard>

          <SystemCard className="p-3 sm:p-4">
            <div className="font-mono text-[10px] tracking-wider text-slate-400 uppercase">
              30-DAY RATE
            </div>
            <div className="mt-1.5 font-mono text-xl font-bold text-system-primary sm:text-2xl">
              {rate30Day}%
            </div>
          </SystemCard>

          <SystemCard className="p-3 sm:p-4">
            <div className="font-mono text-[10px] tracking-wider text-slate-400 uppercase">
              THIS WEEK
            </div>
            <div className="mt-1.5 font-mono text-xl font-bold text-system-success sm:text-2xl">
              {thisWeekDisplay}
            </div>
          </SystemCard>
        </div>

        {/* 12-Week Execution Grid (Heatmap) */}
        <SystemCard className="space-y-4 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-mono text-xs font-bold tracking-wider text-slate-200 uppercase sm:text-sm">
                12-WEEK EXECUTION GRID
              </h3>
              <p className="mt-0.5 font-sans text-xs text-slate-400">
                Tap any date tile to inspect or retroactively update its log.
              </p>
            </div>

            <div className="flex items-center gap-3 font-mono text-[10px] tracking-wider text-slate-400 uppercase">
              <span className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="h-3 w-3 rounded-sm border border-system-border/80 bg-[#1A1E2B]"
                />
                NO LOG
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="h-3 w-3 rounded-sm border border-system-success/80 bg-system-success shadow-[0_0_6px_rgba(16,185,129,0.45)]"
                />
                EXECUTED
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
                      const isExecutedDay = completedDatesSet.has(cell.date);
                      const isSelected = activeSelectedDate === cell.date;

                      return (
                        <button
                          key={cell.date}
                          type="button"
                          disabled={cell.isFuture}
                          onClick={() => setSelectedDate(cell.date)}
                          title={`${formatShortDate(cell.date)} — ${
                            isExecutedDay ? 'EXECUTED' : 'NO LOG'
                          }`}
                          aria-label={`${formatShortDate(cell.date)}: ${
                            isExecutedDay ? 'Executed' : 'No log'
                          }`}
                          aria-pressed={isSelected}
                          className={`h-7 w-7 rounded-md border transition-all sm:h-8 sm:w-8 ${
                            cell.isFuture
                              ? 'cursor-not-allowed border-system-border/35 bg-system-bg/40 opacity-30'
                              : isExecutedDay
                                ? 'cursor-pointer border-system-success/85 bg-system-success shadow-[0_0_10px_rgba(16,185,129,0.35)] hover:brightness-110'
                                : 'cursor-pointer border-system-border/80 bg-[#1A1E2B] hover:border-slate-600'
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

          {/* Selected Date Retroactive Toggle Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-system-border bg-system-bg/85 px-3.5 py-2.5 sm:px-4">
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full ${
                  isSelectedDateLogged
                    ? 'bg-system-success shadow-[0_0_8px_#10B981]'
                    : 'bg-slate-600'
                }`}
              />
              <span className="font-mono text-xs font-semibold tracking-wider text-slate-200 uppercase">
                {formatShortDate(activeSelectedDate)} &mdash;{' '}
                <span
                  className={
                    isSelectedDateLogged
                      ? 'text-system-success'
                      : 'text-slate-400'
                  }
                >
                  {isSelectedDateLogged ? 'EXECUTED' : 'NO LOG'}
                </span>
              </span>
              {activeSelectedDate === today && (
                <SystemBadge variant="primary">TODAY</SystemBadge>
              )}
            </div>

            <button
              type="button"
              onClick={handleToggleSelectedDate}
              disabled={isTogglingDate}
              className={`inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-3.5 font-mono text-xs font-bold tracking-wider uppercase transition-all active:scale-95 disabled:opacity-50 ${
                isSelectedDateLogged
                  ? 'border-system-border bg-system-surface text-slate-300 hover:border-slate-600 hover:text-slate-100'
                  : 'border-system-primary/50 bg-system-primary/14 text-system-primary shadow-[0_0_16px_rgba(0,229,255,0.14)] hover:bg-system-primary/22'
              }`}
            >
              {isSelectedDateLogged ? (
                <>
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  REMOVE LOG
                </>
              ) : (
                <>
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  LOG DATE
                </>
              )}
            </button>
          </div>
        </SystemCard>
      </div>
    </div>
  );
}
