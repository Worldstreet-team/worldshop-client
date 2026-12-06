import { XCircleIcon, SearchIcon, WarningIcon } from '@worldstreet/icons';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { rules } from '@ws/config/marketplace-rules';
import type { Anchor } from '@ws/lib/areas';
import type { Category } from '@ws/lib/data/types';
import { formatCount, plural } from '@ws/lib/format';
import { clearAll, filterChips, groupName, removeGroup } from '@ws/lib/search/filter-labels';
import type { FilterKey, Filters } from '@ws/lib/search/filters';
import { hrefSet, hrefWith, type SearchParams } from '@ws/lib/search/params';
import { radiusLabel, radiusParam, widerRadius, type Radius } from '@ws/lib/search/radius';

const PATH = '/search';
const LINK = 'text-brand-text hover:underline';

/** The page's one h1 says what was found and where. */
export function ResultsHeading({ query, anchor, total, shown, radius = null }: { query: string; anchor: Anchor; total: number; shown: number; radius?: Radius }) {
  // "near" only when the buyer asked for a distance; by default the results are from everywhere
  const near = radius === null ? '' : ` near ${anchor.label}`;
  const title =
    total === 0
      ? query ? `No results for “${query}”${near}` : `Nothing listed${near} yet`
      : query
        ? `${formatCount(total)} ${total === 1 ? 'result' : 'results'} for “${query}”`
        : `${formatCount(total)} ${total === 1 ? 'listing' : 'listings'}${near}`;
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <h1 className="type-heading-2">{title}</h1>
      {/* always there and polite, so "Show more" is announced */}
      <p aria-live="polite" className="type-body-sm text-fg-muted empty:hidden">
        {shown < total ? `Showing ${formatCount(shown)} of ${formatCount(total)}` : null}
      </p>
    </div>
  );
}

/** One removable chip per chosen value, then Clear all. */
export function ActiveFilters({ filters, categories, params }: { filters: Filters; categories: readonly Category[]; params: SearchParams }) {
  const chips = filterChips(filters, categories);
  if (chips.length === 0) return null;
  return (
    <ul aria-label="Active filters" className="flex flex-wrap items-center gap-stack-xs">
      {chips.map((c) => (
        <li key={`${c.key}:${c.label}`}>
          <Button asChild variant="secondary" size="sm">
            <Link to={hrefSet(PATH, params, c.remove)}>
              <span className="sr-only">Remove filter: </span>
              {c.label}
              <XCircleIcon />
            </Link>
          </Button>
        </li>
      ))}
      {chips.length > 1 && (
        <li>
          <Button asChild variant="link" size="sm">
            <Link to={hrefSet(PATH, params, clearAll())}>Clear all</Link>
          </Button>
        </li>
      )}
    </ul>
  );
}

const radiusHref = (params: SearchParams, r: Radius) => hrefWith(PATH, params, 'radius', r === rules.location.defaultRadius ? null : radiusParam(r));

/** Nothing found: widen the area, drop a filter, or try another way in. Only
 *  suggestions that find something are offered. */
export function NoResults({ anchor, radius, radiusCounts, filterCounts, filters, categories, params }: {
  anchor: Anchor;
  radius: Radius;
  radiusCounts: ReadonlyMap<Radius, number>;
  filterCounts: ReadonlyMap<FilterKey, number>;
  filters: Filters;
  categories: readonly Category[];
  params: SearchParams;
}) {
  const wider = widerRadius(radius, radiusCounts, 0);
  const drops = [...filterCounts].filter(([, n]) => n > 0);
  const title = wider !== undefined ? 'Try a wider area' : drops.length > 0 ? 'Try removing a filter' : 'Try a different word, or browse a category';
  return (
    <div className="flex flex-col items-center gap-stack-md py-section text-center">
      <SearchIcon aria-hidden className="size-icon-lg text-fg-muted" />
      <h2 className="type-heading-4">{title}</h2>
      <div className="flex flex-wrap justify-center gap-stack-sm">
        {wider !== undefined && (
          <Button asChild>
            <Link to={radiusHref(params, wider)}>
              {plural(radiusCounts.get(wider)!, 'result')} {wider === null ? 'everywhere' : `within ${radiusLabel(wider)}`}
            </Link>
          </Button>
        )}
        {drops.map(([k, n]) => (
          <Button key={k} asChild variant="secondary">
            <Link to={hrefSet(PATH, params, removeGroup(k))}>
              Remove {groupName(k, filters, categories)} ({plural(n, 'result')})
            </Link>
          </Button>
        ))}
      </div>
      {wider === undefined && drops.length === 0 && (
        <p className="type-body-sm text-fg-muted">
          {radius === null ? 'Nothing matches yet.' : `Nothing near ${anchor.label} matches yet.`} Browse{' '}
          {categories.slice(0, 4).map((c, i) => (
            <span key={c.id}>
              {i > 0 && ', '}
              <Link to={`${PATH}?cat=${c.id}`} className={LINK}>{c.name}</Link>
            </span>
          ))}
          .
        </p>
      )}
    </div>
  );
}

/** After the last result: say the list is complete, and offer a wider area if it has more. */
export function EndOfResults({ total, radius, radiusCounts, params }: { total: number; radius: Radius; radiusCounts: ReadonlyMap<Radius, number>; params: SearchParams }) {
  const wider = widerRadius(radius, radiusCounts, total);
  const showAll = total > rules.search.pageSize;
  if (wider === undefined && !showAll) return null;
  return (
    <div className="flex flex-col items-center gap-stack-sm text-center">
      <p className="type-body-sm text-fg-muted">
        {showAll ? `You've seen all ${formatCount(total)} results` : "That's everything"}
        {radius !== null && ` within ${radiusLabel(radius)}`}.
      </p>
      {wider !== undefined && (
        <Button asChild variant="secondary">
          <Link to={radiusHref(params, wider)}>
            {plural(radiusCounts.get(wider)! - total, 'more result')} {wider === null ? 'everywhere' : `within ${radiusLabel(wider)}`}
          </Link>
        </Button>
      )}
    </div>
  );
}

export function ProhibitedResults() {
  return (
    <p className="flex items-center gap-stack-sm type-body">
      <WarningIcon aria-hidden className="size-icon-md shrink-0" />
      <span>
        Some items can&apos;t be sold on WorldStore. <Link to="/help/prohibited-items" className={LINK}>See what isn&apos;t allowed</Link>.
      </span>
    </p>
  );
}
