export interface Category {
  id: number;
  name: string;
  color: string;
}

export type CreateCategoryInput = Omit<Category, 'id'>;
