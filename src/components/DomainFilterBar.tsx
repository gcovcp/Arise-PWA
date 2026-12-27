import type { Category } from '../types';

export interface DomainFilterBarProps {
  categories: Category[];
  selectedCategoryId: number | null;
  onSelectCategoryId: (categoryId: number | null) => void;
}

export function DomainFilterBar({
  categories,
  selectedCategoryId,
  onSelectCategoryId,
}: DomainFilterBarProps) {
  if (categories.length === 0) return null;

  const isAllSelected =
    selectedCategoryId === null ||
    !categories.some((cat) => cat.id === selectedCategoryId);

  return (
    <div
      role="group"
      aria-label="Filter by domain"
      className="no-scrollbar -mx-1 flex items-center gap-2 overflow-x-auto px-1 py-0.5"
    >
      <button
        type="button"
        aria-pressed={isAllSelected}
        onClick={() => onSelectCategoryId(null)}
        className={`inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border px-3.5 font-mono text-xs font-bold tracking-wider uppercase transition-all active:scale-95 ${
          isAllSelected
            ? 'border-system-primary/55 bg-system-primary/14 text-system-primary shadow-[0_0_16px_rgba(0,229,255,0.14)]'
            : 'border-system-border bg-system-surface/90 text-slate-400 hover:border-slate-700 hover:text-slate-200'
        }`}
      >
        ALL
      </button>

      {categories.map((category) => {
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
                : 'border-system-border bg-system-surface/90 text-slate-300 hover:border-slate-700 hover:text-slate-100'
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
  );
}
