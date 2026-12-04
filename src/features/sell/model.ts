import type { useListingEditor } from '@/features/stores/hooks/useListingEditor';

export type Editor = ReturnType<typeof useListingEditor>;
export type Errors = Record<string, string>;

export const STEPS = ['Photos', 'Details', 'Title', 'Price', 'Location', 'Review'] as const;
export const TITLES = ['Add photos', 'Category and details', 'Title and description', 'Price and offers', 'Where the item is', 'Review and publish'];

/** The step a field belongs to, so a rejected save opens where the problem is. */
export function stepOf(field: string) {
  if (field === 'images') return 1;
  if (field === 'category' || field === 'condition' || field === 'customFields' || field.startsWith('attr-')) return 2;
  if (field === 'name' || field === 'description' || field === 'tags') return 3;
  if (['priceType', 'basePrice', 'maxPrice', 'compareAtPrice', 'dealEndsOn', 'dealEndsAt', 'variants'].includes(field)) return 4;
  if (['country', 'state', 'city'].includes(field)) return 5;
  return 6;
}

export const digits = (text: string) => text.replace(/[^\d]/g, '');
