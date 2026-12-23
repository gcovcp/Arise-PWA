export const REFLECTION_MOOD_TAGS = [
  'FOCUSED',
  'CALM',
  'STEADY',
  'RESILIENT',
  'TIRED',
] as const;

export type ReflectionMoodTag = (typeof REFLECTION_MOOD_TAGS)[number];

/**
 * Concrete win / evidence record stored in Dexie `evidenceEntries`.
 */
export interface EvidenceEntry {
  id: number;
  title: string;
  description?: string;
  categoryId?: number | null;
  date: string; // YYYY-MM-DD
  createdAt: string; // ISO-8601 timestamp
}

export interface CreateEvidenceEntryInput {
  title: string;
  description?: string;
  categoryId?: number | null;
  date: string; // YYYY-MM-DD
}

/**
 * Daily personal reflection stored in Dexie `dailyReflections`,
 * uniquely indexed by `&date`.
 */
export interface DailyReflection {
  id: number;
  date: string; // YYYY-MM-DD (unique)
  content: string;
  moodTag?: ReflectionMoodTag | string;
  updatedAt: string; // ISO-8601 timestamp
}
