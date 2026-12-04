import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Skeleton } from '@/components/app/skeleton';
import { useCategories } from '@/features/catalog/hooks/useCategories';
import { listingCount, subtreeCount } from '@/features/catalog/categoryTree';
import { categoryIcon } from '@/features/shell/categoryIcons';
import { usePageTitle } from '@/shared/hooks/usePageTitle';

// Sections listed under each department before the "N more" link takes over.
const SHOWN = 5;

const NUMBER_WORDS = [
  'No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
  'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
];
const inWords = (n: number) => NUMBER_WORDS[n] ?? n.toLocaleString('en-NG');

/**
 * /categories — every department and its sections on one screen, ported from
 * the sandbox's directory.
 *
 * Unlike the header bar, which drops empty departments, this shows all of
 * them: it is the map of the catalogue, and a department with nothing in it
 * yet still tells a seller where their stock would go.
 */
export default function Categories() {
  usePageTitle('All categories');
  const { categories, isLoading } = useCategories();

  const departments = useMemo(
    () =>
      categories
        .filter((c) => !c.parentId)
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((d) => ({
          ...d,
          total: subtreeCount(categories, d.id),
          sections: categories
            .filter((c) => c.parentId === d.id)
            .sort((a, b) => a.sortOrder - b.sortOrder),
        })),
    [categories],
  );
  const stocked = departments.filter((d) => d.total > 0).length;

  return (
    <div className="flex flex-col gap-stack-xl">
      <header className="flex flex-col gap-stack-xs">
        <h1 className="type-heading-1">All categories</h1>
        <p className="max-w-prose text-fg-muted">
          {isLoading
            ? 'The whole map of the marketplace on one screen.'
            : departments.length === 0
              ? 'The category list could not be loaded right now. Try again in a moment.'
              : `${inWords(departments.length)} departments, the whole map on one screen. ${inWords(stocked)} of them have listings today. The rest still list their sections, so you can see where things will go.`}
        </p>
      </header>

      <ul className="grid gap-stack-xl sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" aria-busy={isLoading || undefined}>
        {isLoading
          ? Array.from({ length: 6 }, (_, i) => <li key={i}><Skeleton className="h-48" /></li>)
          : departments.map((d) => {
              const Icon = categoryIcon(d.slug);
              const more = d.sections.length - SHOWN;
              return (
                <li key={d.id} className="flex flex-col items-start gap-stack-sm">
                  <Link to={`/categories/${d.slug}`} className="group flex items-center gap-stack-sm">
                    <span className="grid size-control-lg shrink-0 place-items-center rounded-pill bg-surface-hover">
                      <Icon aria-hidden className="size-icon-sm" />
                    </span>
                    <span className="flex flex-col">
                      <span className="type-label group-hover:underline">{d.name}</span>
                      <span className="type-caption text-fg-muted">{d.total > 0 ? listingCount(d.total) : 'Nothing listed yet'}</span>
                    </span>
                  </Link>

                  {d.sections.length > 0 && (
                    <ul className="flex w-full flex-col gap-stack-xs type-body-sm">
                      {d.sections.slice(0, SHOWN).map((s) => {
                        const n = s.productCount ?? 0;
                        return (
                          <li key={s.id}>
                            <Link to={`/categories/${s.slug}`} className="flex justify-between gap-stack-md text-fg-secondary hover:text-fg hover:underline">
                              <span>{s.name}</span>
                              {n > 0 && <span className="type-caption text-fg-muted">{listingCount(n)}</span>}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  )}

                  {more > 0 && (
                    <Link to={`/categories/${d.slug}`} className="type-body-sm text-brand-text hover:underline">
                      {more} more {more === 1 ? 'section' : 'sections'}
                    </Link>
                  )}
                </li>
              );
            })}
      </ul>
    </div>
  );
}
