import type { SyntheticEvent } from 'react';

export const CATEGORY_PLACEHOLDER = '/images/placeholder-category.svg';
export const PRODUCT_PLACEHOLDER = '/images/placeholder-product.png';

export function imageFallback(placeholder: string) {
  return (e: SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    if (img.dataset.fallbackApplied) return;
    img.dataset.fallbackApplied = 'true';
    img.src = placeholder;
  };
}
