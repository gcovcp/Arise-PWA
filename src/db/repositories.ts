import type {
  Category,
  CreateCategoryInput,
  CreateEvidenceEntryInput,
  CreateHabitInput,
  DailyReflection,
  EvidenceEntry,
  Habit,
  HabitLog,
} from '../types';
import { ariseDb } from './ariseDb';

// ---------------------------------------------------------------------------
// Categories CRUD
// ---------------------------------------------------------------------------

export async function getCategories(): Promise<Category[]> {
  return ariseDb.categories.orderBy('name').toArray();
}

export async function createCategory(
  input: CreateCategoryInput,
): Promise<Category> {
  const record: Omit<Category, 'id'> = {
    name: input.name.trim(),
    color: input.color,
  };
  const id = await ariseDb.categories.add(record);
  return { id, ...record };
}

export async function deleteCategory(id: number): Promise<void> {
  await ariseDb.categories.delete(id);
}

// ---------------------------------------------------------------------------
// Habits (Protocols) CRUD
// ---------------------------------------------------------------------------

export async function getActiveHabits(): Promise<Habit[]> {
  return ariseDb.habits
    .orderBy('createdAt')
    .filter((habit) => !habit.isArchived)
    .toArray();
}

export async function createHabit(input: CreateHabitInput): Promise<Habit> {
  const record: Omit<Habit, 'id'> = {
    name: input.name.trim(),
    description: input.description?.trim() || undefined,
    categoryId: input.categoryId ?? null,
    frequency: input.frequency,
    difficulty: input.difficulty,
    statType: input.statType,
    isMandatoryDaily: input.isMandatoryDaily,
    isArchived: false,
    createdAt: new Date().toISOString(),
  };
  const id = await ariseDb.habits.add(record);
  return { id, ...record };
}

export async function archiveHabit(habitId: number): Promise<void> {
  await ariseDb.habits.update(habitId, { isArchived: true });
}

/**
 * Atomically toggles completion for `(habitId, date)` using the compound
 * unique index `&[habitId+completedDate]`.
 * @returns `true` when marked completed, `false` when completion is removed.
 */
export async function toggleHabitCompletion(
  habitId: number,
  date: string,
): Promise<boolean> {
  return ariseDb.transaction('rw', ariseDb.habitLogs, async () => {
    const existing = await ariseDb.habitLogs
      .where('[habitId+completedDate]')
      .equals([habitId, date])
      .first();

    if (existing) {
      await ariseDb.habitLogs.delete(existing.id);
      return false;
    }

    await ariseDb.habitLogs.add({
      habitId,
      completedDate: date,
    });
    return true;
  });
}

export async function getLogsByDate(date: string): Promise<HabitLog[]> {
  return ariseDb.habitLogs.where('completedDate').equals(date).toArray();
}

// ---------------------------------------------------------------------------
// Self-Esteem (Evidence & Daily Reflections) CRUD
// ---------------------------------------------------------------------------

export async function getEvidenceEntries(): Promise<EvidenceEntry[]> {
  const entries = await ariseDb.evidenceEntries
    .orderBy('date')
    .reverse()
    .toArray();
  return entries.sort(
    (a, b) =>
      b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt),
  );
}

export async function createEvidenceEntry(
  input: CreateEvidenceEntryInput,
): Promise<EvidenceEntry> {
  const record: Omit<EvidenceEntry, 'id'> = {
    title: input.title.trim(),
    description: input.description?.trim() || undefined,
    categoryId: input.categoryId ?? null,
    date: input.date,
    createdAt: new Date().toISOString(),
  };
  const id = await ariseDb.evidenceEntries.add(record);
  return { id, ...record };
}

export async function deleteEvidenceEntry(id: number): Promise<void> {
  await ariseDb.evidenceEntries.delete(id);
}

export async function getReflectionByDate(
  date: string,
): Promise<DailyReflection | undefined> {
  return ariseDb.dailyReflections.where('date').equals(date).first();
}

export async function saveReflection(
  date: string,
  content: string,
  moodTag?: string,
): Promise<DailyReflection> {
  return ariseDb.transaction('rw', ariseDb.dailyReflections, async () => {
    const existing = await ariseDb.dailyReflections
      .where('date')
      .equals(date)
      .first();
    const updatedAt = new Date().toISOString();

    if (existing) {
      const updated: DailyReflection = {
        ...existing,
        content,
        moodTag,
        updatedAt,
      };
      await ariseDb.dailyReflections.put(updated);
      return updated;
    }

    const record: Omit<DailyReflection, 'id'> = {
      date,
      content,
      moodTag,
      updatedAt,
    };
    const id = await ariseDb.dailyReflections.add(record);
    return { id, ...record };
  });
}

export async function getAllReflections(): Promise<DailyReflection[]> {
  return ariseDb.dailyReflections.orderBy('date').reverse().toArray();
}

// ---------------------------------------------------------------------------
// Grouped Repository Namespaces
// ---------------------------------------------------------------------------

export const categoriesRepository = {
  getCategories,
  createCategory,
  deleteCategory,
};

export const habitsRepository = {
  getActiveHabits,
  createHabit,
  archiveHabit,
  toggleHabitCompletion,
  getLogsByDate,
};

export const selfEsteemRepository = {
  getEvidenceEntries,
  createEvidenceEntry,
  deleteEvidenceEntry,
  getReflectionByDate,
  saveReflection,
  getAllReflections,
};
