import { useEffect, useState } from 'react';

/**
 * Returns the user's local calendar date formatted as `YYYY-MM-DD`.
 */
export function getLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Parses a `YYYY-MM-DD` string as a local calendar Date without UTC drift.
 */
export function parseLocalDate(isoDate: string): Date {
  const [yearStr, monthStr, dayStr] = isoDate.split('-');
  return new Date(Number(yearStr), Number(monthStr) - 1, Number(dayStr));
}

/**
 * Returns the last `days` local `YYYY-MM-DD` dates in chronological order
 * (oldest first, ending on `referenceDate`), immune to DST shifts.
 */
export function getLastNDays(
  days: number,
  referenceDate: Date = new Date(),
): string[] {
  const count = Math.max(0, Math.floor(days));
  const result: string[] = [];
  const baseYear = referenceDate.getFullYear();
  const baseMonth = referenceDate.getMonth();
  const baseDay = referenceDate.getDate();

  for (let offset = count - 1; offset >= 0; offset -= 1) {
    const d = new Date(baseYear, baseMonth, baseDay - offset);
    result.push(getLocalDateString(d));
  }
  return result;
}

/**
 * Returns the Monday–Sunday local calendar week bounds (`YYYY-MM-DD`)
 * containing `referenceDate`.
 */
export function getCurrentWeekRange(referenceDate: Date = new Date()): {
  start: string;
  end: string;
} {
  const dayOfWeek = referenceDate.getDay(); // 0 (Sun) .. 6 (Sat)
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

  const monday = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate() + diffToMonday,
  );
  const sunday = new Date(
    monday.getFullYear(),
    monday.getMonth(),
    monday.getDate() + 6,
  );

  return {
    start: getLocalDateString(monday),
    end: getLocalDateString(sunday),
  };
}

export interface HeatmapWeekColumn {
  mondayDate: string;
  monthLabel: string | null;
  days: {
    date: string;
    isFuture: boolean;
    isToday: boolean;
  }[];
}

/**
 * Builds a 12-week Monday–Sunday matrix ending in the week containing `todayIso`.
 * Each column has 7 days (`0` = Mon .. `6` = Sun).
 */
export function buildTwelveWeekGrid(
  todayIso: string,
  weeksCount = 12,
): {
  weeks: HeatmapWeekColumn[];
  startDate: string;
  endDate: string;
} {
  const todayDate = parseLocalDate(todayIso);
  const dayOfWeek = todayDate.getDay();
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

  const currentMonday = new Date(
    todayDate.getFullYear(),
    todayDate.getMonth(),
    todayDate.getDate() + diffToMonday,
  );

  const firstMonday = new Date(
    currentMonday.getFullYear(),
    currentMonday.getMonth(),
    currentMonday.getDate() - (weeksCount - 1) * 7,
  );

  const weeks: HeatmapWeekColumn[] = [];
  let previousMonth = -1;

  for (let w = 0; w < weeksCount; w += 1) {
    const weekMonday = new Date(
      firstMonday.getFullYear(),
      firstMonday.getMonth(),
      firstMonday.getDate() + w * 7,
    );

    const days: HeatmapWeekColumn['days'] = [];
    let labelMonth: string | null = null;

    for (let d = 0; d < 7; d += 1) {
      const cellDate = new Date(
        weekMonday.getFullYear(),
        weekMonday.getMonth(),
        weekMonday.getDate() + d,
      );
      const iso = getLocalDateString(cellDate);
      const cellMonth = cellDate.getMonth();

      if (labelMonth === null && cellMonth !== previousMonth) {
        if (w === 0 || cellDate.getDate() <= 7) {
          labelMonth = cellDate
            .toLocaleDateString('en-US', { month: 'short' })
            .toUpperCase();
        }
        previousMonth = cellMonth;
      }

      days.push({
        date: iso,
        isFuture: iso > todayIso,
        isToday: iso === todayIso,
      });
    }

    weeks.push({
      mondayDate: getLocalDateString(weekMonday),
      monthLabel: labelMonth,
      days,
    });
  }

  const startDate = weeks[0].days[0].date;
  const endDate = weeks[weeks.length - 1].days[6].date;

  return { weeks, startDate, endDate };
}

/**
 * Formats a `YYYY-MM-DD` local date string into a short monospace label,
 * e.g. `DEC 27`.
 */
export function formatShortDate(dateStr: string): string {
  const localDate = parseLocalDate(dateStr);
  return localDate
    .toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
    })
    .toUpperCase();
}

/**
 * Formats a `YYYY-MM-DD` local date string into a tactical System header label,
 * e.g. `WED // DEC 23, 2026`.
 */
export function formatSystemDateLabel(isoDate: string): string {
  const localDate = parseLocalDate(isoDate);

  const weekday = localDate
    .toLocaleDateString('en-US', { weekday: 'short' })
    .toUpperCase();
  const monthDayYear = localDate
    .toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    })
    .toUpperCase();

  return `${weekday} // ${monthDayYear}`;
}

/**
 * Formats a `YYYY-MM-DD` local date string into a compact badge label,
 * e.g. `DEC 23, 2026`.
 */
export function formatShortSystemDate(isoDate: string): string {
  const localDate = parseLocalDate(isoDate);
  return localDate
    .toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    })
    .toUpperCase();
}

/**
 * React hook that returns today's local `YYYY-MM-DD` date and refreshes
 * automatically when the PWA returns to foreground or crosses midnight.
 */
export function useTodayDate(): string {
  const [today, setToday] = useState<string>(() => getLocalDateString());

  useEffect(() => {
    const syncDate = () => {
      const current = getLocalDateString();
      setToday((prev) => (prev === current ? prev : current));
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        syncDate();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('focus', syncDate);
    const intervalId = window.setInterval(syncDate, 60_000);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('focus', syncDate);
      window.clearInterval(intervalId);
    };
  }, []);

  return today;
}
