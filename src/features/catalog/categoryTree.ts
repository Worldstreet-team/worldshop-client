import type { Category } from "@/features/catalog/types";

export function subtreeCount(categories: Category[], id: string): number {
  const own = categories.find((c) => c.id === id)?.productCount ?? 0;
  const children = categories
    .filter((c) => c.parentId === id)
    .reduce((n, c) => n + subtreeCount(categories, c.id), 0);
  return own + children;
}

export type Department = Category & { total: number };

export function departmentsWithStock(categories: Category[]): Department[] {
  return categories
    .filter((c) => !c.parentId)
    .map((c) => ({ ...c, total: subtreeCount(categories, c.id) }))
    .filter((c) => c.total > 0)
    .sort((a, b) => b.total - a.total);
}

export function childrenWithStock(categories: Category[], parentId: string): Department[] {
  return categories
    .filter((c) => c.parentId === parentId)
    .map((c) => ({ ...c, total: subtreeCount(categories, c.id) }))
    .filter((c) => c.total > 0)
    .sort((a, b) => b.total - a.total);
}

export function listingCount(n: number): string {
  return `${n.toLocaleString("en-NG")} ${n === 1 ? "listing" : "listings"}`;
}

export function categoryImage(categories: Category[], id: string, photos: Record<string, string>): string | undefined {
  const own = categories.find((c) => c.id === id)?.image;
  if (own) return own;
  const under = (parent: string): string[] => [parent, ...categories.filter((c) => c.parentId === parent).flatMap((c) => under(c.id))];
  const inside = new Set(under(id));
  const newest = Object.keys(photos).find((c) => inside.has(c));
  return newest ? photos[newest] : undefined;
}
