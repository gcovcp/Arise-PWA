import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  ListChecks,
} from 'lucide-react';
import { SystemBadge, SystemCard } from '../../components';
import {
  getAllReflections,
  getReflectionByDate,
  saveReflection,
} from '../../db';
import { REFLECTION_MOOD_TAGS, type ReflectionMoodTag } from '../../types';
import {
  formatShortSystemDate,
  formatSystemDateLabel,
  useTodayDate,
} from '../../utils/dateUtils';

const FIVE_QUESTION_TEMPLATE = [
  '1. One thing I did well today:\n',
  '2. One thing I found difficult today:\n',
  "3. One thing I'm grateful for today:\n",
  "4. One promise I'm making to tomorrow's me:\n",
  '5. Evidence against my inner critic:\n',
].join('\n');

export function DailyReflections() {
  const today = useTodayDate();
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const savedToday = useLiveQuery(() => getReflectionByDate(today), [today]);
  const allReflections = useLiveQuery(() => getAllReflections(), []);

  // Local draft overrides keyed by date so async IndexedDB loads hydrate cleanly
  // without overwriting active user edits or needing synchronous effect resets.
  const [contentDraft, setContentDraft] = useState<{
    date: string;
    value: string;
  } | null>(null);
  const [moodDraft, setMoodDraft] = useState<{
    date: string;
    value: string | undefined;
  } | null>(null);

  const [isSaving, setIsSaving] = useState(false);
  const [justSavedFlash, setJustSavedFlash] = useState(false);
  const [isArchiveOpen, setIsArchiveOpen] = useState(false);
  const [expandedPastDate, setExpandedPastDate] = useState<string | null>(null);

  useEffect(() => {
    if (!justSavedFlash) return;
    const timer = window.setTimeout(() => {
      setJustSavedFlash(false);
    }, 2800);
    return () => window.clearTimeout(timer);
  }, [justSavedFlash]);

  const content =
    contentDraft?.date === today
      ? contentDraft.value
      : (savedToday?.content ?? '');

  const moodTag =
    moodDraft?.date === today ? moodDraft.value : savedToday?.moodTag;

  const trimmedContent = content.trim();

  const isSyncedWithSaved =
    Boolean(savedToday) &&
    trimmedContent.length > 0 &&
    trimmedContent === savedToday!.content.trim() &&
    (moodTag ?? undefined) === (savedToday!.moodTag ?? undefined);

  const pastReflections = (allReflections ?? []).filter(
    (entry) => entry.date !== today,
  );

  const handleToggleMood = (tag: ReflectionMoodTag) => {
    const nextMood = moodTag === tag ? undefined : tag;
    setMoodDraft({ date: today, value: nextMood });
    setJustSavedFlash(false);
  };

  const handleInsertTemplate = () => {
    const nextValue =
      content.trim().length === 0
        ? FIVE_QUESTION_TEMPLATE
        : `${content.trimEnd()}\n\n${FIVE_QUESTION_TEMPLATE}`;

    setContentDraft({ date: today, value: nextValue });
    if (justSavedFlash) setJustSavedFlash(false);
    textareaRef.current?.focus();
  };

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!trimmedContent || isSaving) return;

    setIsSaving(true);
    try {
      await saveReflection(today, trimmedContent, moodTag || undefined);
      setContentDraft(null);
      setMoodDraft(null);
      setJustSavedFlash(true);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Today's Reflection Editor Card */}
      <SystemCard
        accent={isSyncedWithSaved ? 'success' : 'secondary'}
        className="p-4 sm:p-6"
      >
        <form onSubmit={handleSave} className="space-y-5">
          {/* Card Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-3.5">
            <div>
              <div className="font-mono text-[11px] tracking-[0.16em] text-slate-400 uppercase">
                {formatSystemDateLabel(today)}
              </div>
              <h2 className="mt-0.5 font-mono text-sm font-bold tracking-wider text-slate-100 uppercase sm:text-base">
                DAILY CHECK-IN
              </h2>
            </div>

            {isSyncedWithSaved && (
              <SystemBadge variant="success" dot>
                RECORDED
              </SystemBadge>
            )}
          </div>

          {/* Calm Non-Judgmental Mood Tag Selector */}
          <fieldset className="space-y-2">
            <legend className="flex w-full items-center justify-between font-mono text-xs font-medium tracking-wider text-slate-400 uppercase">
              <span>STATE TAG</span>
              <span className="text-[10px] text-slate-500">OPTIONAL</span>
            </legend>
            <div className="flex flex-wrap gap-2">
              {REFLECTION_MOOD_TAGS.map((tag) => {
                const isSelected = moodTag === tag;
                return (
                  <button
                    key={tag}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleToggleMood(tag)}
                    className={`min-h-11 cursor-pointer rounded-xl border px-3.5 py-2 font-mono text-xs font-semibold tracking-wider uppercase transition-all duration-150 active:scale-95 ${
                      isSelected
                        ? 'border-system-secondary bg-system-secondary/15 text-slate-100 shadow-[0_0_16px_rgba(168,85,247,0.18)]'
                        : 'border-white/[0.08] bg-system-bg/80 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Distraction-Free Inter Sans-Serif Textarea (16px) + 5-Question Template Trigger */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="daily-reflection-content"
                className="font-mono text-xs font-medium tracking-wider text-slate-400 uppercase"
              >
                REFLECTION LOG
              </label>

              <button
                type="button"
                onClick={handleInsertTemplate}
                className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl border border-system-secondary/40 bg-system-secondary/12 px-3.5 font-mono text-xs font-semibold tracking-wider text-system-secondary uppercase shadow-[0_0_14px_rgba(168,85,247,0.1)] transition-all duration-150 hover:bg-system-secondary/20 active:scale-95"
              >
                <ListChecks className="h-3.5 w-3.5" aria-hidden="true" />+
                5-QUESTION TEMPLATE
              </button>
            </div>

            <textarea
              ref={textareaRef}
              id="daily-reflection-content"
              rows={8}
              value={content}
              onChange={(e) => {
                setContentDraft({ date: today, value: e.target.value });
                if (justSavedFlash) setJustSavedFlash(false);
              }}
              placeholder="Write calmly and honestly. What did you learn today, how did you handle pressure, and what deserves acknowledgment?"
              className="min-h-[180px] w-full resize-y rounded-xl border border-white/[0.08] bg-system-bg/85 px-4 py-3.5 font-sans text-base leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-system-primary focus:ring-1 focus:ring-system-primary focus:outline-none"
            />
          </div>

          {/* Explicit Save Button with Clear Emerald "RECORDED" Feedback */}
          <button
            type="submit"
            disabled={isSaving || !trimmedContent}
            className={`flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-6 font-mono text-sm font-bold tracking-[0.18em] uppercase transition-all duration-200 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none ${
              justSavedFlash || isSyncedWithSaved
                ? 'border border-system-success/60 bg-system-success/18 text-system-success shadow-[0_0_24px_rgba(16,185,129,0.2)] hover:bg-system-success/25'
                : 'bg-system-primary text-[#0A0A0F] shadow-[0_0_24px_rgba(0,229,255,0.3)] hover:brightness-110'
            }`}
          >
            {isSaving ? (
              'SAVING...'
            ) : justSavedFlash || isSyncedWithSaved ? (
              <>
                <Check
                  className="h-4 w-4"
                  strokeWidth={2.75}
                  aria-hidden="true"
                />
                RECORDED
              </>
            ) : (
              'LOG REFLECTION'
            )}
          </button>
        </form>
      </SystemCard>

      {/* Collapsible Past Reflections Archive */}
      <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#0F131F]/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-md">
        <button
          type="button"
          onClick={() => setIsArchiveOpen((prev) => !prev)}
          aria-expanded={isArchiveOpen}
          className="flex min-h-13 w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-system-bg/40 sm:px-5"
        >
          <div className="flex items-center gap-2.5">
            <BookOpen
              className="h-4 w-4 shrink-0 text-system-secondary"
              aria-hidden="true"
            />
            <span className="font-mono text-xs font-semibold tracking-wider text-slate-200 uppercase sm:text-sm">
              ARCHIVE // PAST REFLECTIONS
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <SystemBadge variant="neutral">
              {pastReflections.length}
            </SystemBadge>
            <ChevronDown
              aria-hidden="true"
              className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${
                isArchiveOpen ? 'rotate-180 text-system-secondary' : ''
              }`}
            />
          </div>
        </button>

        {isArchiveOpen && (
          <div className="border-t border-white/[0.08]">
            {pastReflections.length === 0 ? (
              <div className="px-4 py-8 text-center font-mono text-xs tracking-wider text-slate-500 uppercase">
                NO PAST REFLECTIONS ARCHIVED YET.
              </div>
            ) : (
              <ul className="divide-y divide-white/[0.08]">
                {pastReflections.map((entry) => {
                  const isExpanded = expandedPastDate === entry.date;
                  return (
                    <li key={entry.id}>
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedPastDate((prev) =>
                            prev === entry.date ? null : entry.date,
                          )
                        }
                        aria-expanded={isExpanded}
                        className="flex min-h-12 w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-system-bg/50 sm:px-5"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-semibold tracking-wider text-slate-200 uppercase">
                            {formatShortSystemDate(entry.date)}
                          </span>
                          {entry.moodTag && (
                            <SystemBadge variant="milestone">
                              {entry.moodTag}
                            </SystemBadge>
                          )}
                        </div>

                        <ChevronRight
                          aria-hidden="true"
                          className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
                            isExpanded ? 'rotate-90 text-system-primary' : ''
                          }`}
                        />
                      </button>

                      {isExpanded && (
                        <div className="border-t border-white/[0.06] bg-system-bg/60 px-4 py-4 sm:px-5">
                          <p className="font-sans text-sm leading-relaxed break-words whitespace-pre-line text-slate-200">
                            {entry.content}
                          </p>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
