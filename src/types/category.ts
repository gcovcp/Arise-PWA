export const DOMAIN_COLOR_PALETTE = [
  { label: 'CYAN', hex: '#00E5FF' },
  { label: 'PURPLE', hex: '#A855F7' },
  { label: 'EMERALD', hex: '#10B981' },
  { label: 'AMBER', hex: '#F59E0B' },
  { label: 'BLUE', hex: '#3B82F6' },
  { label: 'ROSE', hex: '#F43F5E' },
] as const;

export type DomainAccentHex = (typeof DOMAIN_COLOR_PALETTE)[number]['hex'];

export interface Category {
  id: number;
  name: string;
  color: string;
}

export type CreateCategoryInput = Omit<Category, 'id'>;
