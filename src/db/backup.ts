import type {
  Category,
  DailyReflection,
  EvidenceEntry,
  Habit,
  HabitLog,
} from '../types';
import { getLocalDateString } from '../utils/dateUtils';
import { ariseDb } from './ariseDb';

export const ARISE_BACKUP_APP_ID = 'Arise' as const;
export const ARISE_BACKUP_SCHEMA_VERSION = 1 as const;

export interface AriseBackupData {
  categories: Category[];
  habits: Habit[];
  habitLogs: HabitLog[];
  evidenceEntries: EvidenceEntry[];
  dailyReflections: DailyReflection[];
}

export interface AriseBackupPayload {
  app: typeof ARISE_BACKUP_APP_ID;
  schemaVersion: typeof ARISE_BACKUP_SCHEMA_VERSION;
  exportedAt: string;
  data: AriseBackupData;
}

export interface AriseDataCounts {
  categories: number;
  habits: number;
  habitLogs: number;
  evidenceEntries: number;
  dailyReflections: number;
  totalRecords: number;
}

export interface AriseExportResult {
  filename: string;
  exportedAt: string;
  counts: AriseDataCounts;
}

export interface AriseImportResult {
  exportedAt: string;
  counts: AriseDataCounts;
}

function computeCounts(data: AriseBackupData): AriseDataCounts {
  const categories = data.categories.length;
  const habits = data.habits.length;
  const habitLogs = data.habitLogs.length;
  const evidenceEntries = data.evidenceEntries.length;
  const dailyReflections = data.dailyReflections.length;

  return {
    categories,
    habits,
    habitLogs,
    evidenceEntries,
    dailyReflections,
    totalRecords:
      categories + habits + habitLogs + evidenceEntries + dailyReflections,
  };
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isFinitePositiveId(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1;
}

function validateBackupPayload(raw: unknown): AriseBackupPayload {
  if (!isPlainObject(raw)) {
    throw new Error('INVALID BACKUP FORMAT: ROOT PAYLOAD MUST BE A JSON OBJECT.');
  }

  if (raw.app !== ARISE_BACKUP_APP_ID) {
    throw new Error(
      'UNRECOGNIZED BACKUP SIGNATURE: EXPECTED APP IDENTIFIER "Arise".',
    );
  }

  if (raw.schemaVersion !== ARISE_BACKUP_SCHEMA_VERSION) {
    throw new Error(
      `UNSUPPORTED SCHEMA VERSION: EXPECTED v${ARISE_BACKUP_SCHEMA_VERSION}.`,
    );
  }

  if (typeof raw.exportedAt !== 'string' || !raw.exportedAt.trim()) {
    throw new Error('INVALID BACKUP METADATA: MISSING "exportedAt" TIMESTAMP.');
  }

  if (!isPlainObject(raw.data)) {
    throw new Error('INVALID BACKUP PAYLOAD: MISSING "data" OBJECT.');
  }

  const {
    categories,
    habits,
    habitLogs,
    evidenceEntries,
    dailyReflections,
  } = raw.data;

  if (
    !Array.isArray(categories) ||
    !Array.isArray(habits) ||
    !Array.isArray(habitLogs) ||
    !Array.isArray(evidenceEntries) ||
    !Array.isArray(dailyReflections)
  ) {
    throw new Error(
      'CORRUPTED BACKUP TABLES: ALL FIVE SYSTEM TABLES MUST BE ARRAYS.',
    );
  }

  const validCategoryIds = new Set<number>();
  for (const item of categories) {
    if (
      !isPlainObject(item) ||
      !isFinitePositiveId(item.id) ||
      typeof item.name !== 'string' ||
      typeof item.color !== 'string'
    ) {
      throw new Error('INVALID RECORD IN "categories" TABLE.');
    }
    validCategoryIds.add(item.id);
  }

  const normalizedHabits: Habit[] = [];
  for (const item of habits) {
    if (
      !isPlainObject(item) ||
      !isFinitePositiveId(item.id) ||
      typeof item.name !== 'string' ||
      (item.frequency !== 'DAILY' && item.frequency !== 'WEEKLY') ||
      (item.difficulty !== 'EASY' &&
        item.difficulty !== 'MEDIUM' &&
        item.difficulty !== 'HARD') ||
      (item.weeklyTarget !== undefined &&
        (typeof item.weeklyTarget !== 'number' ||
          !Number.isInteger(item.weeklyTarget) ||
          item.weeklyTarget < 1)) ||
      typeof item.isArchived !== 'boolean' ||
      typeof item.createdAt !== 'string'
    ) {
      throw new Error('INVALID RECORD IN "habits" TABLE.');
    }

    const parsedHabit = item as unknown as Habit;
    normalizedHabits.push({
      ...parsedHabit,
      categoryId:
        typeof parsedHabit.categoryId === 'number' &&
        validCategoryIds.has(parsedHabit.categoryId)
          ? parsedHabit.categoryId
          : null,
      weeklyTarget:
        parsedHabit.frequency === 'WEEKLY'
          ? (parsedHabit.weeklyTarget ?? 1)
          : 1,
    });
  }

  const seenHabitLogKeys = new Set<string>();
  for (const item of habitLogs) {
    if (
      !isPlainObject(item) ||
      !isFinitePositiveId(item.id) ||
      !isFinitePositiveId(item.habitId) ||
      typeof item.completedDate !== 'string'
    ) {
      throw new Error('INVALID RECORD IN "habitLogs" TABLE.');
    }
    const compoundKey = `${item.habitId}:${item.completedDate}`;
    if (seenHabitLogKeys.has(compoundKey)) {
      throw new Error(
        `DUPLICATE COMPLETION LOG DETECTED FOR HABIT #${item.habitId} ON ${item.completedDate}.`,
      );
    }
    seenHabitLogKeys.add(compoundKey);
  }

  const normalizedEvidence: EvidenceEntry[] = [];
  for (const item of evidenceEntries) {
    if (
      !isPlainObject(item) ||
      !isFinitePositiveId(item.id) ||
      typeof item.title !== 'string' ||
      typeof item.date !== 'string' ||
      typeof item.createdAt !== 'string'
    ) {
      throw new Error('INVALID RECORD IN "evidenceEntries" TABLE.');
    }
    const parsedEntry = item as unknown as EvidenceEntry;
    normalizedEvidence.push({
      ...parsedEntry,
      categoryId:
        typeof parsedEntry.categoryId === 'number' &&
        validCategoryIds.has(parsedEntry.categoryId)
          ? parsedEntry.categoryId
          : null,
    });
  }

  const seenReflectionDates = new Set<string>();
  for (const item of dailyReflections) {
    if (
      !isPlainObject(item) ||
      !isFinitePositiveId(item.id) ||
      typeof item.date !== 'string' ||
      typeof item.content !== 'string' ||
      typeof item.updatedAt !== 'string'
    ) {
      throw new Error('INVALID RECORD IN "dailyReflections" TABLE.');
    }
    if (seenReflectionDates.has(item.date)) {
      throw new Error(
        `DUPLICATE DAILY REFLECTION DATE DETECTED (${item.date}).`,
      );
    }
    seenReflectionDates.add(item.date);
  }

  return {
    app: ARISE_BACKUP_APP_ID,
    schemaVersion: ARISE_BACKUP_SCHEMA_VERSION,
    exportedAt: raw.exportedAt,
    data: {
      categories: categories as unknown as Category[],
      habits: normalizedHabits,
      habitLogs: habitLogs as unknown as HabitLog[],
      evidenceEntries: normalizedEvidence,
      dailyReflections: dailyReflections as unknown as DailyReflection[],
    },
  };
}

/**
 * Exports all tables from `ariseDb` into a versioned JSON backup file
 * and triggers a browser download named `arise-backup-YYYY-MM-DD.json`.
 */
export async function exportAriseData(): Promise<AriseExportResult> {
  const data = await ariseDb.transaction(
    'r',
    [
      ariseDb.categories,
      ariseDb.habits,
      ariseDb.habitLogs,
      ariseDb.evidenceEntries,
      ariseDb.dailyReflections,
    ],
    async () => {
      const [
        categories,
        rawHabits,
        habitLogs,
        evidenceEntries,
        dailyReflections,
      ] = await Promise.all([
        ariseDb.categories.toArray(),
        ariseDb.habits.toArray(),
        ariseDb.habitLogs.toArray(),
        ariseDb.evidenceEntries.toArray(),
        ariseDb.dailyReflections.toArray(),
      ]);

      const habits = rawHabits.map((habit) => ({
        ...habit,
        weeklyTarget:
          habit.frequency === 'WEEKLY' ? (habit.weeklyTarget ?? 1) : 1,
      }));

      return {
        categories,
        habits,
        habitLogs,
        evidenceEntries,
        dailyReflections,
      };
    },
  );

  const exportedAt = new Date().toISOString();
  const payload: AriseBackupPayload = {
    app: ARISE_BACKUP_APP_ID,
    schemaVersion: ARISE_BACKUP_SCHEMA_VERSION,
    exportedAt,
    data,
  };

  const filename = `arise-backup-${getLocalDateString()}.json`;
  const serialized = JSON.stringify(payload, null, 2);
  const blob = new Blob([serialized], { type: 'application/json' });
  const objectUrl = URL.createObjectURL(blob);

  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = filename;
  anchor.rel = 'noopener';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);

  // Delay revoking URL slightly so mobile browsers initiate download reliably
  window.setTimeout(() => {
    URL.revokeObjectURL(objectUrl);
  }, 1500);

  return {
    filename,
    exportedAt,
    counts: computeCounts(data),
  };
}

/**
 * Parses and validates an Arise JSON backup file, then atomically clears and
 * restores all five IndexedDB tables inside a single Dexie `rw` transaction.
 */
export async function importAriseData(file: File): Promise<AriseImportResult> {
  const rawText = await file.text();
  if (!rawText.trim()) {
    throw new Error('BACKUP FILE IS EMPTY.');
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawText);
  } catch {
    throw new Error('INVALID JSON SYNTAX: UNABLE TO PARSE BACKUP FILE.');
  }

  const payload = validateBackupPayload(parsedJson);
  const { data } = payload;

  await ariseDb.transaction(
    'rw',
    [
      ariseDb.categories,
      ariseDb.habits,
      ariseDb.habitLogs,
      ariseDb.evidenceEntries,
      ariseDb.dailyReflections,
    ],
    async () => {
      await Promise.all([
        ariseDb.categories.clear(),
        ariseDb.habits.clear(),
        ariseDb.habitLogs.clear(),
        ariseDb.evidenceEntries.clear(),
        ariseDb.dailyReflections.clear(),
      ]);

      if (data.categories.length > 0) {
        await ariseDb.categories.bulkAdd(data.categories);
      }
      if (data.habits.length > 0) {
        await ariseDb.habits.bulkAdd(data.habits);
      }
      if (data.habitLogs.length > 0) {
        await ariseDb.habitLogs.bulkAdd(data.habitLogs);
      }
      if (data.evidenceEntries.length > 0) {
        await ariseDb.evidenceEntries.bulkAdd(data.evidenceEntries);
      }
      if (data.dailyReflections.length > 0) {
        await ariseDb.dailyReflections.bulkAdd(data.dailyReflections);
      }
    },
  );

  return {
    exportedAt: payload.exportedAt,
    counts: computeCounts(data),
  };
}
