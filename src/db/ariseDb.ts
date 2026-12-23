import Dexie, { type EntityTable } from 'dexie';
import type {
  Category,
  DailyReflection,
  EvidenceEntry,
  Habit,
  HabitLog,
} from '../types';

export class AriseDatabase extends Dexie {
  categories!: EntityTable<Category, 'id'>;
  habits!: EntityTable<Habit, 'id'>;
  habitLogs!: EntityTable<HabitLog, 'id'>;
  evidenceEntries!: EntityTable<EvidenceEntry, 'id'>;
  dailyReflections!: EntityTable<DailyReflection, 'id'>;

  constructor() {
    super('AriseDatabase');

    this.version(1).stores({
      categories: '++id, name, color',
      habits:
        '++id, name, description, categoryId, frequency, difficulty, isArchived, createdAt',
      habitLogs: '++id, habitId, completedDate, &[habitId+completedDate]',
      evidenceEntries: '++id, title, description, categoryId, date, createdAt',
      dailyReflections: '++id, &date, content, moodTag, updatedAt',
    });
  }
}

export const ariseDb = new AriseDatabase();
