import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Skeleton } from '@/components/app/skeleton';
import { AspectRatio } from '@/components/ui/aspect-ratio';
import { useCategories } from '@/features/catalog/hooks/useCategories';
import { categoryImage, listingCount, subtreeCount } from '@/features/catalog/categoryTree';
import { categoryIcon } from '@/features/shell/categoryIcons';
import { departmentImage } from '@/features/shell/sectionArt';
import { artClass } from '@/components/patterns/category-nav-01/art-class';
import { cn } from '@/lib/utils';
import { usePageTitle } from '@/shared/hooks/usePageTitle';

const GRID = 'grid grid-cols-2 gap-x-stack-grid gap-y-stack-lg sm:grid-cols-3 lg:grid-cols-4';

/**
 * /categories — every department as a picture. Buyers choose by what they see,
 * so sections are not listed: a section's link lands on its department's
 * results anyway (ws/app/redirects.tsx).
 *
 * Unlike the header menu this orders by stock, so the departments with something
 * to look at come first. Empty ones stay: they show a seller where stock goes.
 */
export default function Categories() {
  usePageTitle('All categories');
  const { categories, photos, isLoading } = useCategories();

  const departments = useMemo(
    () =>
      categories
        .filter((c) => !c.parentId && c.isActive !== false)
        .map((d) => ({
          ...d,
          total: subtreeCount(categories, d.id),
          picture: departmentImage(d.slug, d.image) ?? categoryImage(categories, d.id, photos),
        }))
        .sort((a, b) => Number(b.total > 0) - Number(a.total > 0) || a.sortOrder - b.sortOrder),
    [categories, photos],
  );

  return (
    <div className="flex flex-col gap-stack-lg">
      <h1 className="type-heading-1">All categories</h1>

      {!isLoading && departments.length === 0 ? (
        <p className="text-fg-muted">The categories could not be loaded right now. Try again in a moment.</p>
      ) : (
        <ul className={GRID} aria-busy={isLoading || undefined}>
          {isLoading
            ? Array.from({ length: 8 }, (_, i) => <li key={i}><Skeleton className="aspect-square h-auto" /></li>)
            : departments.map((d) => {
                const Icon = categoryIcon(d.slug);
                return (
                  <li key={d.id} className="min-w-0">
                    <Link to={`/search?cat=${d.slug}`} className="group flex flex-col gap-stack-sm rounded-panel">
                      <AspectRatio ratio={1} className="overflow-hidden rounded-panel bg-surface-default">
                        {d.picture ? (
                          <img src={d.picture} alt="" loading="lazy" className={cn('size-full p-0 transition-transform duration-considered group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100', artClass(d.picture), d.picture.startsWith('/categories/') && 'p-3')} />
                        ) : (
                          <span className="grid size-full place-items-center">
                            <Icon aria-hidden className="size-icon-lg text-fg-muted" />
                          </span>
                        )}
                      </AspectRatio>
                      <span className="flex flex-col">
                        <span className="type-label group-hover:underline">{d.name}</span>
                        <span className="type-caption text-fg-muted">{d.total > 0 ? listingCount(d.total) : 'Nothing listed yet'}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
        </ul>
      )}
    </div>
  );
}
