import { useEffect, useState } from 'react';
import { Award, Trash2, X } from 'lucide-react';
import { CategoryBadge, SystemBadge } from '../../components';
import { deleteEvidenceEntry } from '../../db';
import type { Category, EvidenceEntry } from '../../types';
import { formatShortSystemDate } from '../../utils/dateUtils';

export interface EvidenceCardProps {
  entry: EvidenceEntry;
  category?: Category | null;
}

export function EvidenceCard({ entry, category = null }: EvidenceCardProps) {
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Auto-dismiss inline delete confirmation after 5s on mobile
  useEffect(() => {
    if (!isConfirmingDelete) return;
    const timer = window.setTimeout(() => {
      setIsConfirmingDelete(false);
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [isConfirmingDelete]);

  const handleConfirmDelete = async () => {
    if (isDeleting) return;
    setIsDeleting(true);
    try {
      await deleteEvidenceEntry(entry.id);
    } finally {
      setIsDeleting(false);
      setIsConfirmingDelete(false);
    }
  };

  return (
    <article className="relative overflow-hidden rounded-xl border border-white/[0.08] bg-[#0F131F]/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_8px_28px_rgba(0,0,0,0.44)] backdrop-blur-md transition-all duration-200 hover:border-system-secondary/35 hover:bg-[#131827]/85">
      {/* Subtle Top Purple Illumination Hairline */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-system-secondary/55 to-transparent"
      />

      <div className="flex items-start gap-3.5 p-4 sm:p-5">
        {/* Emblem Icon */}
        <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-system-secondary/30 bg-system-secondary/10 text-system-secondary">
          <Award className="h-5 w-5" aria-hidden="true" />
        </div>

        {/* Content */}
        <div className="min-w-0 flex-1">
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <SystemBadge variant="milestone">
              {formatShortSystemDate(entry.date)}
            </SystemBadge>
            {category && <CategoryBadge category={category} />}
          </div>

          <h2 className="font-mono text-base leading-snug font-semibold tracking-wide break-words text-slate-100">
            {entry.title}
          </h2>

          {entry.description && (
            <p className="mt-2 font-sans text-sm leading-relaxed break-words whitespace-pre-line text-slate-300">
              {entry.description}
            </p>
          )}
        </div>

        {/* Mobile-Safe Delete Trigger (>= 44x44px, strictly #EF4444) */}
        {!isConfirmingDelete && (
          <button
            type="button"
            onClick={() => setIsConfirmingDelete(true)}
            aria-label={`Delete evidence ${entry.title}`}
            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-system-destructive/65 transition-colors hover:bg-system-destructive/10 hover:text-system-destructive active:bg-system-destructive/15"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Inline Mobile-Safe Delete Confirmation Bar */}
      {isConfirmingDelete && (
        <div
          role="group"
          aria-label={`Confirm deleting ${entry.title}`}
          className="flex items-center justify-between gap-3 border-t border-system-destructive/25 bg-system-destructive/[0.06] px-4 py-2.5 sm:px-5"
        >
          <span className="font-mono text-xs tracking-wider text-system-destructive uppercase">
            DELETE EVIDENCE?
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsConfirmingDelete(false)}
              disabled={isDeleting}
              className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1 rounded-lg border border-white/[0.08] bg-system-bg px-3 font-mono text-xs font-medium tracking-wider text-slate-300 uppercase transition-colors hover:border-slate-600 hover:text-slate-100"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              CANCEL
            </button>

            <button
              type="button"
              onClick={handleConfirmDelete}
              disabled={isDeleting}
              className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-system-destructive/50 bg-system-destructive/15 px-3.5 font-mono text-xs font-semibold tracking-wider text-system-destructive uppercase transition-colors hover:bg-system-destructive/25 active:scale-95 disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              {isDeleting ? 'DELETING...' : 'DELETE'}
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
