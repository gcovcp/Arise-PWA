import { useLiveQuery } from 'dexie-react-hooks';
import { getCategories } from '../db';

export interface DomainChipSelectorProps {
  selectedCategoryId: number | null;
  onSelectCategoryId: (categoryId: number | null) => void;
  onOpenManageDomains?: () => void;
}

export function DomainChipSelector({
  selectedCategoryId,
  onSelectCategoryId,
  onOpenManageDomains,
}: DomainChipSelectorProps) {
  const categories = useLiveQuery(() => getCategories(), []);
  const list = categories ?? [];

  const isNoneSelected =
    selectedCategoryId === null ||
    (categories !== undefined &&
      !list.some((cat) => cat.id === selectedCategoryId));

  return (
    <fieldset className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <legend className="font-mono text-xs font-semibold tracking-wider text-slate-300 uppercase">
          DOMAIN (OPTIONAL)
        </legend>

        {onOpenManageDomains && (
          <button
            type="button"
            onClick={onOpenManageDomains}
            className="inline-flex min-h-11 cursor-pointer items-center rounded-lg px-2.5 font-mono text-[11px] font-semibold tracking-wider text-system-primary uppercase transition-colors hover:bg-system-primary/10"
          >
            + MANAGE DOMAINS
          </button>
        )}
      </div>

      <div className="no-scrollbar -mx-1 flex items-center gap-2 overflow-x-auto px-1 py-0.5">
        {/* NONE Chip */}
        <button
          type="button"
          aria-pressed={isNoneSelected}
          onClick={() => onSelectCategoryId(null)}
          className={`inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border px-3.5 font-mono text-xs font-semibold tracking-wider uppercase transition-all active:scale-95 ${
            isNoneSelected
              ? 'border-system-primary bg-system-primary/14 text-system-primary shadow-[0_0_16px_rgba(0,229,255,0.14)]'
              : 'border-system-border bg-system-surface text-slate-400 hover:border-slate-700 hover:text-slate-200'
          }`}
        >
          NONE
        </button>

        {list.map((category) => {
          const isSelected = selectedCategoryId === category.id;
          return (
            <button
              key={category.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelectCategoryId(category.id)}
              style={
                isSelected
                  ? {
                      borderColor: category.color,
                      backgroundColor: `${category.color}20`,
                      color: category.color,
                    }
                  : undefined
              }
              className={`inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-xl border px-3.5 font-mono text-xs font-semibold tracking-wider uppercase transition-all active:scale-95 ${
                isSelected
                  ? 'shadow-[0_4px_16px_rgba(0,0,0,0.3)]'
                  : 'border-system-border bg-system-surface text-slate-300 hover:border-slate-700 hover:text-slate-100'
              }`}
            >
              <span
                aria-hidden="true"
                style={{
                  backgroundColor: category.color,
                  boxShadow: `0 0 6px ${category.color}`,
                }}
                className="h-2 w-2 shrink-0 rounded-full"
              />
              <span>{category.name}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
