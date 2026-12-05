import type { ReactNode } from 'react';
import { SearchIcon } from '@worldstreet/icons';
import { Skeleton } from '@/components/app/skeleton';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/features/marketplace/EmptyState';
import type { DirectoryFilters } from '@/shared/hooks/useDirectoryFilters';
import { LocationFilters } from './LocationFilters';

type Props<T> = {
  title: string;
  noun: [string, string];
  filters: DirectoryFilters;
  items: readonly T[];
  total: number;
  totalPages: number;
  loading: boolean;
  failed: boolean;
  renderItem: (item: T) => ReactNode;
  empty: { icon: ReactNode; title: string; copy: string; action: ReactNode };
  onRetry: () => void;
  children?: ReactNode;
};

export function DirectoryPage<T extends { id: string }>({ title, noun: [one, many], filters, items, total, totalPages, loading, failed, renderItem, empty, onRetry, children }: Props<T>) {
  const { place, page, tokens, setPage, clearAll } = filters;
  const filtered = tokens.length > 0;
  const grid = 'grid gap-stack-grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4';

  return (
    <div className="flex flex-col gap-stack-lg">
      <header className="flex flex-col gap-1">
        <h1 className="type-heading-1">{place ? `${title} in ${place}` : title}</h1>
        {!loading && !failed && <p role="status" className="text-fg-muted">{total.toLocaleString('en-NG')} {total === 1 ? one : many}</p>}
      </header>
      <LocationFilters filters={filters} noun={many} />
      {children}

      {loading ? (
        <div role="status" aria-label={`Loading ${many}`} className={grid}>
          {Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="h-56" />)}
        </div>
      ) : failed ? (
        <EmptyState icon={<SearchIcon />} title={`Couldn't load ${many}`} action={<Button type="button" onClick={onRetry}>Try again</Button>}>
          Check your connection and try again{filtered ? '. Your location is still set' : ''}.
        </EmptyState>
      ) : items.length === 0 ? (
        <EmptyState
          icon={empty.icon}
          title={filtered ? `No ${many} in ${place} yet` : empty.title}
          action={filtered ? <Button type="button" variant="secondary" onClick={clearAll}>Show all locations</Button> : empty.action}
        >
          {filtered ? 'Try a wider area, or clear the location to see everywhere.' : empty.copy}
        </EmptyState>
      ) : (
        <ul className={grid}>
          {items.map((item) => <li key={item.id} className="min-w-0">{renderItem(item)}</li>)}
        </ul>
      )}

      {!loading && !failed && totalPages > 1 && (
        <nav aria-label="Pages" className="flex items-center justify-center gap-stack-md">
          <Button type="button" variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
          <span className="type-body-sm text-fg-muted tabular-nums">Page {page} of {totalPages}</span>
          <Button type="button" variant="secondary" size="sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Next</Button>
        </nav>
      )}
    </div>
  );
}
