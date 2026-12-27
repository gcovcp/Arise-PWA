import { useEffect, useState, type FormEvent } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowLeft, Save, Zap } from 'lucide-react';
import { CategoryManagerModal, DomainChipSelector } from '../../components';
import { createHabit, getCategories, updateHabit } from '../../db';
import type { Habit, HabitDifficulty, HabitFrequency } from '../../types';

export interface ProtocolFormViewProps {
  /**
   * When provided, opens the form in Edit mode (`MODIFY PROTOCOL`).
   */
  initialHabit?: Habit | null;
  onBack: () => void;
  onSaved: () => void;
}

export type AddProtocolViewProps = ProtocolFormViewProps;

const FREQUENCY_OPTIONS: {
  value: HabitFrequency;
  label: string;
  sublabel: string;
}[] = [
  { value: 'DAILY', label: 'DAILY', sublabel: 'Every cycle' },
  { value: 'WEEKLY', label: 'WEEKLY', sublabel: '1x–6x per week' },
];

const WEEKLY_TARGET_OPTIONS = [1, 2, 3, 4, 5, 6] as const;

const DIFFICULTY_OPTIONS: {
  value: HabitDifficulty;
  label: string;
  tier: string;
}[] = [
  { value: 'EASY', label: 'EASY', tier: 'TIER I' },
  { value: 'MEDIUM', label: 'MEDIUM', tier: 'TIER II' },
  { value: 'HARD', label: 'HARD', tier: 'TIER III' },
];

export function ProtocolFormView({
  initialHabit = null,
  onBack,
  onSaved,
}: ProtocolFormViewProps) {
  const isEditing = Boolean(initialHabit);
  const categories = useLiveQuery(() => getCategories(), []);

  const [name, setName] = useState(() => initialHabit?.name ?? '');
  const [description, setDescription] = useState(
    () => initialHabit?.description ?? '',
  );
  const [categoryId, setCategoryId] = useState<number | null>(
    () => initialHabit?.categoryId ?? null,
  );
  const [frequency, setFrequency] = useState<HabitFrequency>(
    () => initialHabit?.frequency ?? 'DAILY',
  );
  const [weeklyTarget, setWeeklyTarget] = useState<number>(() => {
    const raw = initialHabit?.weeklyTarget ?? 1;
    return Math.max(1, Math.min(6, raw));
  });
  const [difficulty, setDifficulty] = useState<HabitDifficulty>(
    () => initialHabit?.difficulty ?? 'MEDIUM',
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isDomainModalOpen, setIsDomainModalOpen] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const trimmedName = name.trim();

  const resolvedCategoryId =
    categoryId !== null &&
    (categories === undefined ||
      categories.some((cat) => cat.id === categoryId))
      ? categoryId
      : null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!trimmedName) {
      setValidationError('PROTOCOL DESIGNATION REQUIRED.');
      return;
    }
    if (isSubmitting) return;

    setIsSubmitting(true);
    setValidationError(null);
    try {
      const payload = {
        name: trimmedName,
        description: description.trim() || undefined,
        categoryId: resolvedCategoryId,
        frequency,
        weeklyTarget: frequency === 'WEEKLY' ? weeklyTarget : 1,
        difficulty,
      };

      if (initialHabit) {
        await updateHabit(initialHabit.id, payload);
      } else {
        await createHabit(payload);
      }
      onSaved();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-dvh flex-col bg-system-bg md:min-h-0 md:rounded-xl md:border md:border-system-border md:bg-system-surface/70 md:shadow-[0_12px_40px_rgba(0,0,0,0.5)]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 flex min-h-14 items-center gap-3 border-b border-system-border bg-system-bg/95 px-3 py-2 backdrop-blur-md md:rounded-t-xl md:bg-system-surface/95 md:px-6">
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
            {isEditing
              ? 'SYSTEM // MODIFY DIRECTIVE'
              : 'SYSTEM // NEW DIRECTIVE'}
          </div>
          <h1 className="truncate font-mono text-base font-bold tracking-wider text-slate-100 uppercase sm:text-lg">
            {isEditing ? 'MODIFY PROTOCOL' : 'INITIALIZE PROTOCOL'}
          </h1>
        </div>
      </header>

      {/* Form Body */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-1 flex-col justify-between"
      >
        <div className="space-y-6 px-4 py-6 sm:px-6 md:p-6">
          {/* Protocol Name */}
          <div className="space-y-2">
            <label
              htmlFor="protocol-name"
              className="flex items-center justify-between font-mono text-xs font-semibold tracking-wider text-slate-300 uppercase"
            >
              <span>PROTOCOL NAME</span>
              <span className="text-[10px] text-system-primary">REQUIRED</span>
            </label>
            <input
              id="protocol-name"
              name="name"
              type="text"
              required
              autoFocus={!isEditing}
              autoComplete="off"
              enterKeyHint="next"
              maxLength={100}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (validationError) setValidationError(null);
              }}
              placeholder="e.g., 30m Strength Conditioning"
              className="min-h-12 w-full rounded-xl border border-system-border bg-system-surface px-4 py-3 font-sans text-base text-slate-100 placeholder:text-slate-500 focus:border-system-primary focus:ring-1 focus:ring-system-primary focus:outline-none"
            />
            {validationError && (
              <p
                role="alert"
                className="font-mono text-xs tracking-wider text-system-primary"
              >
                {validationError}
              </p>
            )}
          </div>

          {/* Parameters / Description */}
          <div className="space-y-2">
            <label
              htmlFor="protocol-description"
              className="flex items-center justify-between font-mono text-xs font-semibold tracking-wider text-slate-300 uppercase"
            >
              <span>PARAMETERS / DESCRIPTION</span>
              <span className="text-[10px] text-slate-500">OPTIONAL</span>
            </label>
            <textarea
              id="protocol-description"
              name="description"
              rows={3}
              maxLength={320}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Define execution criteria, trigger cue, or minimum viable effort..."
              className="w-full resize-none rounded-xl border border-system-border bg-system-surface px-4 py-3 font-sans text-base leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-system-primary focus:ring-1 focus:ring-system-primary focus:outline-none"
            />
          </div>

          {/* Optional Domain Chip Selector */}
          <DomainChipSelector
            selectedCategoryId={resolvedCategoryId}
            onSelectCategoryId={setCategoryId}
            onOpenManageDomains={() => setIsDomainModalOpen(true)}
          />

          {/* Frequency Selector */}
          <fieldset className="space-y-2.5">
            <legend className="font-mono text-xs font-semibold tracking-wider text-slate-300 uppercase">
              EXECUTION FREQUENCY
            </legend>
            <div className="grid grid-cols-2 gap-3">
              {FREQUENCY_OPTIONS.map((option) => {
                const isSelected = frequency === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setFrequency(option.value)}
                    className={`flex min-h-[56px] cursor-pointer flex-col items-start justify-center rounded-xl border px-4 py-2.5 text-left transition-all duration-150 active:scale-[0.98] ${
                      isSelected
                        ? 'border-system-primary bg-system-primary/12 text-slate-100 shadow-[0_0_20px_rgba(0,229,255,0.14)]'
                        : 'border-system-border bg-system-surface text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    <span
                      className={`font-mono text-xs font-bold tracking-widest uppercase ${
                        isSelected ? 'text-system-primary' : 'text-slate-300'
                      }`}
                    >
                      {option.label}
                    </span>
                    <span className="mt-0.5 font-sans text-xs text-slate-500">
                      {option.sublabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Weekly Target Selector (1x to 6x per Monday-Sunday week) */}
          {frequency === 'WEEKLY' && (
            <fieldset className="space-y-2.5">
              <div className="flex items-center justify-between">
                <legend className="font-mono text-xs font-semibold tracking-wider text-slate-300 uppercase">
                  WEEKLY TARGET (MON&ndash;SUN)
                </legend>
                <span className="font-mono text-[11px] font-semibold tracking-wider text-system-primary uppercase">
                  {weeklyTarget}X / WEEK
                </span>
              </div>

              <div className="grid grid-cols-6 gap-2">
                {WEEKLY_TARGET_OPTIONS.map((count) => {
                  const isSelected = weeklyTarget === count;
                  return (
                    <button
                      key={count}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setWeeklyTarget(count)}
                      className={`flex min-h-12 cursor-pointer items-center justify-center rounded-xl border font-mono text-sm font-bold tracking-wider transition-all duration-150 active:scale-95 ${
                        isSelected
                          ? 'border-system-primary bg-system-primary/15 text-system-primary shadow-[0_0_18px_rgba(0,229,255,0.16)]'
                          : 'border-system-border bg-system-surface text-slate-400 hover:border-slate-700 hover:text-slate-200'
                      }`}
                    >
                      {count}x
                    </button>
                  );
                })}
              </div>
            </fieldset>
          )}

          {/* Difficulty Selector */}
          <fieldset className="space-y-2.5">
            <legend className="font-mono text-xs font-semibold tracking-wider text-slate-300 uppercase">
              DIFFICULTY RATING
            </legend>
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
              {DIFFICULTY_OPTIONS.map((option) => {
                const isSelected = difficulty === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setDifficulty(option.value)}
                    className={`flex min-h-[56px] cursor-pointer flex-col items-center justify-center rounded-xl border px-2 py-2.5 text-center transition-all duration-150 active:scale-[0.98] ${
                      isSelected
                        ? 'border-system-primary bg-system-primary/12 text-slate-100 shadow-[0_0_20px_rgba(0,229,255,0.14)]'
                        : 'border-system-border bg-system-surface text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    <span className="font-mono text-[10px] tracking-widest text-slate-500 uppercase">
                      {option.tier}
                    </span>
                    <span
                      className={`mt-0.5 font-mono text-xs font-bold tracking-wider uppercase ${
                        isSelected ? 'text-system-primary' : 'text-slate-300'
                      }`}
                    >
                      {option.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>
        </div>

        {/* Sticky Bottom Execute / Update Action */}
        <div className="sticky bottom-0 z-20 border-t border-system-border bg-system-bg/95 px-4 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))] backdrop-blur-md sm:px-6 md:rounded-b-xl md:bg-system-surface/95 md:pb-4">
          <button
            type="submit"
            disabled={isSubmitting || !trimmedName}
            className="flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-system-primary px-6 font-mono text-sm font-bold tracking-[0.2em] text-[#0A0A0F] uppercase shadow-[0_0_24px_rgba(0,229,255,0.35)] transition-all duration-150 hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
          >
            {isEditing ? (
              <>
                <Save className="h-4 w-4" aria-hidden="true" />
                {isSubmitting ? 'UPDATING...' : 'UPDATE PROTOCOL'}
              </>
            ) : (
              <>
                <Zap className="h-4 w-4 fill-current" aria-hidden="true" />
                {isSubmitting ? 'INITIALIZING...' : 'EXECUTE'}
              </>
            )}
          </button>
        </div>
      </form>

      <CategoryManagerModal
        isOpen={isDomainModalOpen}
        onClose={() => setIsDomainModalOpen(false)}
      />
    </div>
  );
}

export const AddProtocolView = ProtocolFormView;
