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

function normalizeWeeklyTarget(
  frequency: Habit['frequency'],
  weeklyTarget?: number,
): number {
  if (frequency !== 'WEEKLY') return 1;
  if (typeof weeklyTarget !== 'number' || !Number.isFinite(weeklyTarget)) {
    return 1;
  }
  return Math.max(1, Math.min(6, Math.round(weeklyTarget)));
}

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

export async function updateCategory(
  id: number,
  updates: Partial<CreateCategoryInput>,
): Promise<void> {
  await ariseDb.transaction('rw', ariseDb.categories, async () => {
    const existing = await ariseDb.categories.get(id);
    if (!existing) return;

    await ariseDb.categories.put({
      ...existing,
      name: updates.name !== undefined ? updates.name.trim() : existing.name,
      color: updates.color ?? existing.color,
    });
  });
}

/**
 * Deletes a category and atomically clears `categoryId` (`null`) on all
 * referencing `habits` and `evidenceEntries` so no orphaned references remain.
 */
export async function deleteCategory(id: number): Promise<void> {
  await ariseDb.transaction(
    'rw',
    [ariseDb.categories, ariseDb.habits, ariseDb.evidenceEntries],
    async () => {
      await Promise.all([
        ariseDb.habits
          .where('categoryId')
          .equals(id)
          .modify({ categoryId: null }),
        ariseDb.evidenceEntries
          .where('categoryId')
          .equals(id)
          .modify({ categoryId: null }),
      ]);
      await ariseDb.categories.delete(id);
    },
  );
}

// ---------------------------------------------------------------------------
// Habits (Protocols) CRUD
// ---------------------------------------------------------------------------

export async function getHabitById(id: number): Promise<Habit | undefined> {
  return ariseDb.habits.get(id);
}

export async function getAllHabits(): Promise<Habit[]> {
  return ariseDb.habits.orderBy('createdAt').toArray();
}

export async function getActiveHabits(): Promise<Habit[]> {
  return ariseDb.habits
    .orderBy('createdAt')
    .filter((habit) => !habit.isArchived)
    .toArray();
}

export async function getArchivedHabits(): Promise<Habit[]> {
  return ariseDb.habits
    .orderBy('createdAt')
    .reverse()
    .filter((habit) => Boolean(habit.isArchived))
    .toArray();
}

export async function createHabit(input: CreateHabitInput): Promise<Habit> {
  const record: Omit<Habit, 'id'> = {
    name: input.name.trim(),
    description: input.description?.trim() || undefined,
    categoryId: input.categoryId ?? null,
    frequency: input.frequency,
    weeklyTarget: normalizeWeeklyTarget(input.frequency, input.weeklyTarget),
    difficulty: input.difficulty,
    statType: input.statType,
    isMandatoryDaily: input.isMandatoryDaily,
    isArchived: false,
    createdAt: new Date().toISOString(),
  };
  const id = await ariseDb.habits.add(record);
  return { id, ...record };
}

export async function updateHabit(
  id: number,
  updates: Partial<CreateHabitInput>,
): Promise<void> {
  await ariseDb.transaction('rw', ariseDb.habits, async () => {
    const existing = await ariseDb.habits.get(id);
    if (!existing) return;

    const nextFrequency = updates.frequency ?? existing.frequency;
    const rawTarget =
      updates.weeklyTarget !== undefined
        ? updates.weeklyTarget
        : existing.weeklyTarget;

    const updated: Habit = {
      ...existing,
      name: updates.name !== undefined ? updates.name.trim() : existing.name,
      description:
        'description' in updates
          ? updates.description?.trim() || undefined
          : existing.description,
      categoryId:
        'categoryId' in updates
          ? (updates.categoryId ?? null)
          : existing.categoryId,
      frequency: nextFrequency,
      weeklyTarget: normalizeWeeklyTarget(nextFrequency, rawTarget),
      difficulty: updates.difficulty ?? existing.difficulty,
      statType:
        'statType' in updates ? updates.statType : existing.statType,
      isMandatoryDaily:
        'isMandatoryDaily' in updates
          ? updates.isMandatoryDaily
          : existing.isMandatoryDaily,
    };

    await ariseDb.habits.put(updated);
  });
}

export async function archiveHabit(habitId: number): Promise<void> {
  await ariseDb.habits.update(habitId, { isArchived: true });
}

export async function restoreHabit(habitId: number): Promise<void> {
  await ariseDb.habits.update(habitId, { isArchived: false });
}

export async function permanentlyDeleteHabit(habitId: number): Promise<void> {
  await ariseDb.transaction(
    'rw',
    [ariseDb.habits, ariseDb.habitLogs],
    async () => {
      await ariseDb.habitLogs.where('habitId').equals(habitId).delete();
      await ariseDb.habits.delete(habitId);
    },
  );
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

export async function getLogsByDateRange(
  startDate: string,
  endDate: string,
): Promise<HabitLog[]> {
  return ariseDb.habitLogs
    .where('completedDate')
    .between(startDate, endDate, true, true)
    .toArray();
}

export async function getLogsByHabitId(habitId: number): Promise<HabitLog[]> {
  return ariseDb.habitLogs.where('habitId').equals(habitId).toArray();
}

export async function getAllHabitLogs(): Promise<HabitLog[]> {
  return ariseDb.habitLogs.toArray();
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
  updateCategory,
  deleteCategory,
};

export const habitsRepository = {
  getHabitById,
  getAllHabits,
  getActiveHabits,
  getArchivedHabits,
  createHabit,
  updateHabit,
  archiveHabit,
  restoreHabit,
  permanentlyDeleteHabit,
  toggleHabitCompletion,
  getLogsByDate,
  getLogsByDateRange,
  getLogsByHabitId,
  getAllHabitLogs,
};

export const selfEsteemRepository = {
  getEvidenceEntries,
  createEvidenceEntry,
  deleteEvidenceEntry,
  getReflectionByDate,
  saveReflection,
  getAllReflections,
};
