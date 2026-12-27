import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Layers } from 'lucide-react';
import { CategoryManagerModal, SystemBadge } from '../../components';
import {
  getAllReflections,
  getCategories,
  getEvidenceEntries,
} from '../../db';
import { DailyReflections } from './DailyReflections';
import { EvidenceLibrary } from './EvidenceLibrary';

export type SelfEsteemTab = 'evidence' | 'reflections';

export interface SelfEsteemViewProps {
  activeTab: SelfEsteemTab;
  onSelectTab: (tab: SelfEsteemTab) => void;
  onOpenAddEvidence: () => void;
}

export function SelfEsteemView({
  activeTab,
  onSelectTab,
  onOpenAddEvidence,
}: SelfEsteemViewProps) {
  const [isDomainModalOpen, setIsDomainModalOpen] = useState(false);

  const counts = useLiveQuery(async () => {
    const [evidence, reflections, categories] = await Promise.all([
      getEvidenceEntries(),
      getAllReflections(),
      getCategories(),
    ]);
    return {
      evidence: evidence.length,
      reflections: reflections.length,
      categories: categories.length,
    };
  }, []);

  const evidenceCount = counts?.evidence ?? 0;
  const reflectionsCount = counts?.reflections ?? 0;
  const categoriesCount = counts?.categories ?? 0;

  return (
    <section aria-labelledby="self-esteem-heading" className="space-y-5">
      {/* Header */}
      <header className="space-y-3 border-b border-white/[0.08] pb-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-1">
            <div className="font-mono text-xs tracking-[0.16em] text-slate-400 uppercase">
              MODULE // 02 &bull; IDENTITY &amp; PROOF
            </div>
            <h1
              id="self-esteem-heading"
              className="font-mono text-xl font-bold tracking-wider text-system-secondary uppercase drop-shadow-[0_0_12px_rgba(168,85,247,0.25)] sm:text-2xl"
            >
              SELF-ESTEEM ENGINE
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <SystemBadge variant="milestone" className="px-2.5 py-1 text-xs">
              {evidenceCount + reflectionsCount} RECORDED
            </SystemBadge>

            <button
              type="button"
              onClick={() => setIsDomainModalOpen(true)}
              className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#0F131F]/80 px-3 font-mono text-[11px] font-medium tracking-wider text-slate-300 uppercase shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] backdrop-blur-md transition-all duration-200 hover:border-system-secondary/45 hover:text-system-secondary active:scale-95"
            >
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              DOMAINS{categoriesCount > 0 ? ` (${categoriesCount})` : ''}
            </button>
          </div>
        </div>
      </header>

      {/* Segmented Two-Tab Switcher (>= 48px Touch Targets) */}
      <div
        role="tablist"
        aria-label="Self-Esteem Engine Sections"
        className="grid grid-cols-2 gap-1.5 rounded-xl border border-white/[0.08] bg-[#0F131F]/80 p-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-md"
      >
        <button
          type="button"
          role="tab"
          id="tab-evidence"
          aria-selected={activeTab === 'evidence'}
          aria-controls="panel-evidence"
          onClick={() => onSelectTab('evidence')}
          className={`flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-lg px-3 font-mono text-xs font-bold tracking-wider uppercase transition-all duration-150 ${
            activeTab === 'evidence'
              ? 'border border-system-secondary/45 bg-system-secondary/15 text-slate-100 shadow-[0_0_18px_rgba(168,85,247,0.16)]'
              : 'border border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <span>EVIDENCE</span>
          <span
            className={`rounded px-1.5 py-0.5 text-[10px] ${
              activeTab === 'evidence'
                ? 'bg-system-secondary/25 text-system-secondary'
                : 'bg-system-bg/80 text-slate-500'
            }`}
          >
            {evidenceCount}
          </span>
        </button>

        <button
          type="button"
          role="tab"
          id="tab-reflections"
          aria-selected={activeTab === 'reflections'}
          aria-controls="panel-reflections"
          onClick={() => onSelectTab('reflections')}
          className={`flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-lg px-3 font-mono text-xs font-bold tracking-wider uppercase transition-all duration-150 ${
            activeTab === 'reflections'
              ? 'border border-system-secondary/45 bg-system-secondary/15 text-slate-100 shadow-[0_0_18px_rgba(168,85,247,0.16)]'
              : 'border border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <span>REFLECTIONS</span>
          <span
            className={`rounded px-1.5 py-0.5 text-[10px] ${
              activeTab === 'reflections'
                ? 'bg-system-secondary/25 text-system-secondary'
                : 'bg-system-bg/80 text-slate-500'
            }`}
          >
            {reflectionsCount}
          </span>
        </button>
      </div>

      {/* Active Sub-Tab Panel */}
      {activeTab === 'evidence' ? (
        <div
          id="panel-evidence"
          role="tabpanel"
          aria-labelledby="tab-evidence"
        >
          <EvidenceLibrary onOpenAddEvidence={onOpenAddEvidence} />
        </div>
      ) : (
        <div
          id="panel-reflections"
          role="tabpanel"
          aria-labelledby="tab-reflections"
        >
          <DailyReflections />
        </div>
      )}

      <CategoryManagerModal
        isOpen={isDomainModalOpen}
        onClose={() => setIsDomainModalOpen(false)}
      />
    </section>
  );
}
