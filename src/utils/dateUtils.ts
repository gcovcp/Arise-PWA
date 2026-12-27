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
