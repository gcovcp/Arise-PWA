import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Layers, Plus, ShieldCheck } from 'lucide-react';
import { DomainFilterBar, SystemEmptyState } from '../../components';
import { getCategories, getEvidenceEntries } from '../../db';
import { EvidenceCard } from './EvidenceCard';

export interface EvidenceLibraryProps {
  onOpenAddEvidence: () => void;
}

export function EvidenceLibrary({ onOpenAddEvidence }: EvidenceLibraryProps) {
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(
    null,
  );

  const entries = useLiveQuery(() => getEvidenceEntries(), []);
  const categories = useLiveQuery(() => getCategories(), []);

  const categoryList = useMemo(() => categories ?? [], [categories]);
  const categoriesById = useMemo(
    () => new Map(categoryList.map((cat) => [cat.id, cat])),
    [categoryList],
  );

  const effectiveCategoryId =
    selectedCategoryId !== null && categoriesById.has(selectedCategoryId)
      ? selectedCategoryId
      : null;

  const allEntries = entries ?? [];
  const filteredEntries =
    effectiveCategoryId === null
      ? allEntries
      : allEntries.filter((entry) => entry.categoryId === effectiveCategoryId);

  return (
    <div className="space-y-4 pb-20">
      {/* Horizontal Domain Filter Bar (shown when >= 1 category exists) */}
      <DomainFilterBar
        categories={categoryList}
        selectedCategoryId={effectiveCategoryId}
        onSelectCategoryId={setSelectedCategoryId}
      />

      {entries !== undefined && allEntries.length === 0 ? (
        <SystemEmptyState
          code="STATUS // 0x00_EVIDENCE_EMPTY"
          statusMessage="EVIDENCE ARCHIVE EMPTY. LOG CONCRETE PROOF OF PROGRESS."
          description="Document real accomplishments, kept promises, and moments of resilience — grounded facts, not generic affirmations."
          icon={<ShieldCheck className="h-5 w-5" aria-hidden="true" />}
          accent="secondary"
        />
      ) : entries !== undefined && filteredEntries.length === 0 ? (
        <SystemEmptyState
          code="STATUS // 0x00_FILTER_EMPTY"
          statusMessage="NO EVIDENCE LOGGED IN SELECTED DOMAIN."
          description="Switch back to ALL or log proof under this domain."
          icon={<Layers className="h-5 w-5" aria-hidden="true" />}
          accent="none"
        />
      ) : (
        <div className="space-y-3.5">
          {filteredEntries.map((entry) => (
            <EvidenceCard
              key={entry.id}
              entry={entry}
              category={
                entry.categoryId
                  ? (categoriesById.get(entry.categoryId) ?? null)
                  : null
              }
            />
          ))}
        </div>
      )}

      {/* Floating Action Button (+) — Safe-Area Aware Above Mobile Bottom Nav */}
      <button
        type="button"
        onClick={onOpenAddEvidence}
        aria-label="Log new evidence"
        className="fixed right-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-30 flex h-14 w-14 cursor-pointer items-center justify-center rounded-2xl bg-system-primary text-[#0A0A0F] shadow-[0_0_24px_rgba(0,229,255,0.45)] transition-all duration-150 hover:scale-105 hover:brightness-110 active:scale-95 md:right-8 md:bottom-8"
      >
        <Plus className="h-7 w-7" strokeWidth={2.75} aria-hidden="true" />
      </button>
    </div>
  );
}
