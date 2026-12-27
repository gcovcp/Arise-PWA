import { useEffect, useState, type FormEvent } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Check, Layers, Plus, Trash2, X } from 'lucide-react';
import { createCategory, deleteCategory, getCategories } from '../db';
import { DOMAIN_COLOR_PALETTE, type Category } from '../types';
import { SystemCard } from './SystemCard';

export interface CategoryManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

function CategoryRow({ category }: { category: Category }) {
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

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
      await deleteCategory(category.id);
    } finally {
      setIsDeleting(false);
      setIsConfirmingDelete(false);
    }
  };

  return (
    <li className="overflow-hidden rounded-xl border border-system-border bg-system-bg/75">
      <div className="flex min-h-12 items-center justify-between gap-3 px-3.5 py-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            aria-hidden="true"
            style={{
              backgroundColor: category.color,
              boxShadow: `0 0 8px ${category.color}`,
            }}
            className="h-3 w-3 shrink-0 rounded-full"
          />
          <span className="truncate font-mono text-xs font-semibold tracking-wider text-slate-100 uppercase sm:text-sm">
            {category.name}
          </span>
        </div>

        {!isConfirmingDelete && (
          <button
            type="button"
            onClick={() => setIsConfirmingDelete(true)}
            aria-label={`Delete domain ${category.name}`}
            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-system-destructive/70 transition-colors hover:bg-system-destructive/10 hover:text-system-destructive active:bg-system-destructive/15"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {isConfirmingDelete && (
        <div
          role="group"
          aria-label={`Confirm deleting domain ${category.name}`}
          className="flex flex-wrap items-center justify-between gap-2.5 border-t border-system-destructive/25 bg-system-destructive/[0.07] px-3.5 py-2.5"
        >
          <span className="font-mono text-[11px] tracking-wider text-system-destructive uppercase">
            DELETE DOMAIN &amp; UNASSIGN ITEMS?
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsConfirmingDelete(false)}
              disabled={isDeleting}
              className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1 rounded-lg border border-system-border bg-system-bg px-3 font-mono text-xs font-medium tracking-wider text-slate-300 uppercase transition-colors hover:border-slate-600 hover:text-slate-100"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              CANCEL
            </button>

            <button
              type="button"
              onClick={handleConfirmDelete}
              disabled={isDeleting}
              className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-system-destructive/50 bg-system-destructive/18 px-3.5 font-mono text-xs font-bold tracking-wider text-system-destructive uppercase transition-colors hover:bg-system-destructive/28 active:scale-95 disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              {isDeleting ? 'DELETING...' : 'DELETE'}
            </button>
          </div>
        </div>
      )}
    </li>
  );
}

export function CategoryManagerModal({
  isOpen,
  onClose,
}: CategoryManagerModalProps) {
  const categories = useLiveQuery(() => getCategories(), []);
  const list = categories ?? [];

  const [name, setName] = useState('');
  const [color, setColor] = useState<string>(DOMAIN_COLOR_PALETTE[0].hex);
  const [isCreating, setIsCreating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isCreating) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isCreating, onClose]);

  if (!isOpen) return null;

  const trimmedName = name.trim();

  const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!trimmedName) {
      setErrorMessage('DOMAIN NAME REQUIRED.');
      return;
    }
    const duplicate = list.some(
      (cat) => cat.name.toLowerCase() === trimmedName.toLowerCase(),
    );
    if (duplicate) {
      setErrorMessage('DOMAIN ALREADY EXISTS.');
      return;
    }
    if (isCreating) return;

    setIsCreating(true);
    setErrorMessage(null);
    try {
      await createCategory({
        name: trimmedName,
        color,
      });
      setName('');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="domain-manager-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-3 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget && !isCreating) {
          onClose();
        }
      }}
    >
      <SystemCard
        accent="primary"
        hudCorners
        className="flex max-h-[88dvh] w-full max-w-md flex-col border-system-border bg-system-surface"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-system-border px-5 pt-5 pb-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-system-primary/35 bg-system-primary/10 text-system-primary">
              <Layers className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <div className="font-mono text-[10px] tracking-[0.18em] text-system-primary/80 uppercase">
                SYSTEM // CLASSIFICATION
              </div>
              <h2
                id="domain-manager-title"
                className="font-mono text-base font-bold tracking-wider text-slate-100 uppercase"
              >
                DOMAINS
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isCreating}
            aria-label="Close Domains panel"
            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-system-bg hover:text-slate-100"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-6">
          {/* Create Domain Form */}
          <form onSubmit={handleCreate} noValidate className="space-y-4">
            <div className="space-y-2">
              <label
                htmlFor="new-domain-name"
                className="flex items-center justify-between font-mono text-xs font-semibold tracking-wider text-slate-300 uppercase"
              >
                <span>NEW DOMAIN</span>
                <span className="text-[10px] text-slate-500">MAX 32 CHARS</span>
              </label>
              <input
                id="new-domain-name"
                type="text"
                autoComplete="off"
                maxLength={32}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                placeholder="e.g., Physical, Deep Work, Craft"
                className="min-h-12 w-full rounded-xl border border-system-border bg-system-bg px-4 py-2.5 font-sans text-base text-slate-100 placeholder:text-slate-500 focus:border-system-primary focus:ring-1 focus:ring-system-primary focus:outline-none"
              />
              {errorMessage && (
                <p
                  role="alert"
                  className="font-mono text-xs tracking-wider text-system-primary"
                >
                  {errorMessage}
                </p>
              )}
            </div>

            {/* Accent Color Swatches (>= 44px touch targets) */}
            <fieldset className="space-y-2">
              <legend className="font-mono text-xs font-semibold tracking-wider text-slate-300 uppercase">
                ACCENT COLOR
              </legend>
              <div className="grid grid-cols-3 gap-2">
                {DOMAIN_COLOR_PALETTE.map((swatch) => {
                  const isSelected = color === swatch.hex;
                  return (
                    <button
                      key={swatch.hex}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setColor(swatch.hex)}
                      style={
                        isSelected
                          ? {
                              borderColor: swatch.hex,
                              backgroundColor: `${swatch.hex}18`,
                            }
                          : undefined
                      }
                      className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-left transition-all active:scale-95 ${
                        isSelected
                          ? 'text-slate-100'
                          : 'border-system-border bg-system-bg/75 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        style={{
                          backgroundColor: swatch.hex,
                          boxShadow: `0 0 8px ${swatch.hex}`,
                        }}
                        className="flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full"
                      >
                        {isSelected && (
                          <Check
                            className="h-2.5 w-2.5 text-[#0A0A0F]"
                            strokeWidth={3.5}
                            aria-hidden="true"
                          />
                        )}
                      </span>
                      <span className="truncate font-mono text-[11px] font-semibold tracking-wider uppercase">
                        {swatch.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <button
              type="submit"
              disabled={isCreating || !trimmedName}
              className="flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-system-primary px-4 font-mono text-xs font-bold tracking-[0.18em] text-[#0A0A0F] uppercase shadow-[0_0_20px_rgba(0,229,255,0.3)] transition-all hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
            >
              <Plus className="h-4 w-4" strokeWidth={2.75} aria-hidden="true" />
              {isCreating ? 'ADDING...' : 'ADD DOMAIN'}
            </button>
          </form>

          {/* Existing Categories List */}
          <div className="space-y-2.5 border-t border-system-border pt-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-semibold tracking-wider text-slate-300 uppercase">
                CONFIGURED DOMAINS
              </span>
              <span className="font-mono text-[11px] text-slate-500">
                {list.length} TOTAL
              </span>
            </div>

            {categories !== undefined && list.length === 0 ? (
              <div className="rounded-xl border border-dashed border-system-border bg-system-bg/45 px-4 py-6 text-center font-mono text-xs tracking-wider text-slate-500 uppercase">
                NO DOMAINS CONFIGURED YET.
              </div>
            ) : (
              <ul className="space-y-2">
                {list.map((category) => (
                  <CategoryRow key={category.id} category={category} />
                ))}
              </ul>
            )}
          </div>
        </div>
      </SystemCard>
    </div>
  );
}
