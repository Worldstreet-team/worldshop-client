import type { Category } from '@/features/catalog/types';

export function resolveCategoryIds(categories: Category[], categoryId: string): string[] {
  const children = categories.filter((c) => c.parentId === categoryId).map((c) => c.id);
  return children.length > 0 ? children : [categoryId];
}
