export type AppSectionId = 'protocols' | 'self-esteem';

export interface NavItemConfig {
  id: AppSectionId;
  label: string;
  code: string;
  description: string;
}
