import type { Category } from '../types';

export interface CategoryBadgeProps {
  category: Category;
  className?: string;
}

function hexWithAlpha(hex: string, alphaHex: string, fallback: string): string {
  return /^#[0-9a-fA-F]{6}$/.test(hex) ? `${hex}${alphaHex}` : fallback;
}

export function CategoryBadge({
  category,
  className = '',
}: CategoryBadgeProps) {
  const borderColor = hexWithAlpha(category.color, '59', 'rgba(0,229,255,0.35)');
  const bgColor = hexWithAlpha(category.color, '18', 'rgba(0,229,255,0.1)');

  return (
    <span
      style={{
        borderColor,
        backgroundColor: bgColor,
        color: category.color,
      }}
      className={`inline-flex max-w-full items-center gap-1.5 rounded border px-2 py-0.5 font-mono text-[11px] font-medium tracking-wider uppercase ${className}`}
    >
      <span
        aria-hidden="true"
        style={{
          backgroundColor: category.color,
          boxShadow: `0 0 6px ${category.color}`,
        }}
        className="h-1.5 w-1.5 shrink-0 rounded-full"
      />
      <span className="truncate">{category.name}</span>
    </span>
  );
}
