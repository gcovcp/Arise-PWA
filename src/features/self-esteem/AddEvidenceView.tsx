import { useEffect, useState, type FormEvent } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { CategoryManagerModal, DomainChipSelector } from '../../components';
import { createEvidenceEntry, getCategories } from '../../db';
import { getLocalDateString } from '../../utils/dateUtils';

export interface AddEvidenceViewProps {
  onBack: () => void;
  onCreated: () => void;
}

export function AddEvidenceView({ onBack, onCreated }: AddEvidenceViewProps) {
  const categories = useLiveQuery(() => getCategories(), []);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [date, setDate] = useState<string>(() => getLocalDateString());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isDomainModalOpen, setIsDomainModalOpen] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const trimmedTitle = title.trim();

  const resolvedCategoryId =
    categoryId !== null &&
    (categories === undefined ||
      categories.some((cat) => cat.id === categoryId))
      ? categoryId
      : null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!trimmedTitle) {
      setValidationError('EVIDENCE TITLE REQUIRED.');
      return;
    }
    if (isSubmitting) return;

    setIsSubmitting(true);
    setValidationError(null);
    try {
      await createEvidenceEntry({
        title: trimmedTitle,
        description: description.trim() || undefined,
        categoryId: resolvedCategoryId,
        date: date || getLocalDateString(),
      });
      onCreated();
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
          aria-label="Back to Evidence Library"
          className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-transparent text-slate-300 transition-colors hover:border-system-border hover:bg-system-surface hover:text-system-primary active:scale-95"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="min-w-0">
          <div className="font-mono text-[10px] tracking-[0.2em] text-system-secondary uppercase">
            SYSTEM // VERIFIED RECORD
          </div>
          <h1 className="truncate font-mono text-base font-bold tracking-wider text-slate-100 uppercase sm:text-lg">
            LOG EVIDENCE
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
          {/* Evidence Title */}
          <div className="space-y-2">
            <label
              htmlFor="evidence-title"
              className="flex items-center justify-between font-mono text-xs font-semibold tracking-wider text-slate-300 uppercase"
            >
              <span>TITLE</span>
              <span className="text-[10px] text-system-primary">REQUIRED</span>
            </label>
            <input
              id="evidence-title"
              name="title"
              type="text"
              required
              autoFocus
              autoComplete="off"
              enterKeyHint="next"
              maxLength={120}
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (validationError) setValidationError(null);
              }}
              placeholder="e.g., Finished deep-work sprint despite low energy"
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

          {/* Proof / Description */}
          <div className="space-y-2">
            <label
              htmlFor="evidence-description"
              className="flex items-center justify-between font-mono text-xs font-semibold tracking-wider text-slate-300 uppercase"
            >
              <span>PROOF / DESCRIPTION</span>
              <span className="text-[10px] text-slate-500">CONCRETE FACTS</span>
            </label>
            <textarea
              id="evidence-description"
              name="description"
              rows={4}
              maxLength={800}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What happened specifically? What friction did you overcome or what standard did you uphold?"
              className="w-full resize-none rounded-xl border border-system-border bg-system-surface px-4 py-3 font-sans text-base leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-system-primary focus:ring-1 focus:ring-system-primary focus:outline-none"
            />
          </div>

          {/* Optional Domain Chip Selector */}
          <DomainChipSelector
            selectedCategoryId={resolvedCategoryId}
            onSelectCategoryId={setCategoryId}
            onOpenManageDomains={() => setIsDomainModalOpen(true)}
          />

          {/* Date Input */}
          <div className="space-y-2">
            <label
              htmlFor="evidence-date"
              className="flex items-center justify-between font-mono text-xs font-semibold tracking-wider text-slate-300 uppercase"
            >
              <span>DATE</span>
              <span className="text-[10px] text-slate-500">YYYY-MM-DD</span>
            </label>
            <input
              id="evidence-date"
              name="date"
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="min-h-12 w-full rounded-xl border border-system-border bg-system-surface px-4 py-3 font-mono text-base text-slate-100 [color-scheme:dark] focus:border-system-primary focus:ring-1 focus:ring-system-primary focus:outline-none"
            />
          </div>
        </div>

        {/* Sticky Bottom Submit Action */}
        <div className="sticky bottom-0 z-20 border-t border-system-border bg-system-bg/95 px-4 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))] backdrop-blur-md sm:px-6 md:rounded-b-xl md:bg-system-surface/95 md:pb-4">
          <button
            type="submit"
            disabled={isSubmitting || !trimmedTitle}
            className="flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-system-primary px-6 font-mono text-sm font-bold tracking-[0.2em] text-[#0A0A0F] uppercase shadow-[0_0_24px_rgba(0,229,255,0.35)] transition-all duration-150 hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
          >
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            {isSubmitting ? 'RECORDING...' : 'RECORD PROOF'}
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
