export type HabitFrequency = 'DAILY' | 'WEEKLY';
export type HabitDifficulty = 'EASY' | 'MEDIUM' | 'HARD';

/**
 * Optional attribute domains aligned with `Arise_MR.drawio` (`Habit.stat_type`).
 */
export type HabitStatType =
  | 'STRENGTH'
  | 'INTELLIGENCE'
  | 'AGILITY'
  | 'STAMINA'
  | 'SENSE';

/**
 * Domain model representing a user habit ("Protocol").
 * Aligned with `Arise_MR.drawio` (`Habit`) and the Dexie `habits` store.
 * Note: Missed days remain neutral in UI; destructive (#EF4444) is strictly
 * reserved for explicit delete/archive actions.
 */
export interface Habit {
  id: number;
  name: string;
  description?: string;
  categoryId?: number | null;
  frequency: HabitFrequency;
  /**
   * Target completions per Monday–Sunday week when `frequency === 'WEEKLY'`.
   * Defaults to `1`.
   */
  weeklyTarget?: number;
  difficulty: HabitDifficulty;
  statType?: HabitStatType;
  isMandatoryDaily?: boolean;
  isArchived: boolean;
  createdAt: string; // ISO-8601 timestamp
}

export interface CreateHabitInput {
  name: string;
  description?: string;
  categoryId?: number | null;
  frequency: HabitFrequency;
  weeklyTarget?: number;
  difficulty: HabitDifficulty;
  statType?: HabitStatType;
  isMandatoryDaily?: boolean;
}

/**
 * Completion log for a habit on a specific YYYY-MM-DD local date.
 * Aligned with `Arise_MR.drawio` (`HabitLog`) and deduplicated via
 * compound unique index `&[habitId+completedDate]`.
 */
export interface HabitLog {
  id: number;
  habitId: number;
  completedDate: string; // YYYY-MM-DD
}
