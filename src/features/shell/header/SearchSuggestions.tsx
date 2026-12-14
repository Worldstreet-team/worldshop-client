import type { ComponentType, SVGProps } from 'react';
import {
  CategoriesIcon, ClockIcon, ImageIcon, SearchIcon, SearchXIcon, StoreIcon, TrendingUpIcon, XCircleIcon,
} from '@worldstreet/icons';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { suggestionMatch } from '@ws/lib/search/words';
import { t } from '@/shared/i18n';
import { optionKey } from './model';

export type SearchOption =
  | { kind: 'recent' | 'trending' | 'query'; term: string }
  | { kind: 'category'; term: string; cat: string; name: string }
  | { kind: 'seller' | 'listing'; term: string; href: string };

export type SuggestStatus = 'idle' | 'loading' | 'empty' | 'error';

const GROUPS: { label: string; kinds: SearchOption['kind'][] }[] = [
  { label: t('Recent searches'), kinds: ['recent'] },
  { label: t('Trending'), kinds: ['trending'] },
  { label: t('Suggestions'), kinds: ['query'] },
  { label: t('Categories'), kinds: ['category'] },
  { label: t('Sellers'), kinds: ['seller'] },
  { label: t('Listings'), kinds: ['listing'] },
];

const ICONS: Record<SearchOption['kind'], ComponentType<SVGProps<SVGSVGElement>>> = {
  recent: ClockIcon, trending: TrendingUpIcon, query: SearchIcon, category: CategoriesIcon, seller: StoreIcon, listing: ImageIcon,
};

export function Highlight({ text, typed }: { text: string; typed: string }) {
  const ranges = typed.trim() ? suggestionMatch(text, typed) : null;
  if (!ranges?.length) return <>{text}</>;
  const parts: { s: string; hit: boolean }[] = [];
  let at = 0;
  for (const [start, end] of ranges) {
    if (start > at) parts.push({ s: text.slice(at, start), hit: false });
    if (end > start) parts.push({ s: text.slice(Math.max(start, at), end), hit: true });
    at = Math.max(at, end);
  }
  if (at < text.length) parts.push({ s: text.slice(at), hit: false });
  return <>{parts.map((p, i) => (p.hit ? <b key={i} className="font-semibold">{p.s}</b> : <span key={i}>{p.s}</span>))}</>;
}

type Props = {
  listId: string;
  optionId: (i: number) => string;
  options: readonly SearchOption[];
  active: number;
  typed: string;
  status: SuggestStatus;
  showClearRecent: boolean;
  onHover: (i: number) => void;
  onChoose: (o: SearchOption) => void;
  onRemoveRecent: (term: string) => void;
  onClearRecent: () => void;
};

export function SearchSuggestions({
  listId, optionId, options, active, typed, status, showClearRecent, onHover, onChoose, onRemoveRecent, onClearRecent,
}: Props) {
  const rows = GROUPS.map((g) => ({ ...g, items: options.map((o, i) => ({ o, i })).filter(({ o }) => g.kinds.includes(o.kind)) }))
    .filter((g) => g.items.length > 0);
  const q = typed.trim();

  return (
    <div className="flex flex-col gap-stack-sm">
      <p role="status" className="sr-only">
        {status === 'loading' ? t('Loading suggestions') : status === 'empty' ? t('No suggestions') : options.length ? t('{n} suggestions', { n: options.length }) : ''}
      </p>

      <div id={listId} role="listbox" aria-label={t('Search suggestions')} className="flex flex-col gap-stack-sm">
        {rows.map((g) => (
          <div key={g.label} role="group" aria-label={g.label}>
            <p aria-hidden className="px-stack-sm py-1 type-overline text-fg-muted">{g.label}</p>
            {g.items.map(({ o, i }) => {
              const Icon = ICONS[o.kind];
              const selected = i === active;
              return (
                <div
                  key={optionKey(o)}
                  id={optionId(i)}
                  role="option"
                  aria-selected={selected}
                  onMouseMove={() => !selected && onHover(i)}
                  onClick={() => onChoose(o)}
                  className={cn(
                    'flex min-h-control-md cursor-pointer items-center gap-stack-sm rounded-control px-stack-sm type-body-sm text-fg transition-colors duration-fast motion-reduce:transition-none',
                    selected ? 'bg-brand-solid text-brand-on-solid' : 'hover:bg-surface-strong',
                  )}
                >
                  <Icon aria-hidden className={cn('size-icon-sm shrink-0', !selected && 'text-fg-muted')} />
                  <span className="min-w-0 flex-1 truncate">
                    <Highlight text={o.term} typed={typed} />
                    {o.kind === 'category' && <span className={cn(!selected && 'text-fg-muted')}> {t('in {name}', { name: o.name })}</span>}
                  </span>
                  {o.kind === 'recent' && (
                    <span
                      aria-hidden
                      title={t('Remove from recent searches')}
                      className="grid size-control-sm place-items-center rounded-control hover:bg-surface-hover"
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveRecent(o.term);
                      }}
                    >
                      <XCircleIcon className="size-icon-sm" />
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {status === 'loading' && (
        <div aria-hidden className="flex flex-col gap-1 px-stack-sm" data-testid="suggest-loading">
          {[0, 1, 2].map((n) => (
            <div key={n} className="flex h-control-md items-center gap-stack-sm">
              <span className="size-icon-sm shrink-0 animate-pulse rounded-full bg-surface-strong motion-reduce:animate-none" />
              <span className={cn('h-3 animate-pulse rounded-pill bg-surface-strong motion-reduce:animate-none', n === 1 ? 'w-1/2' : 'w-2/3')} />
            </div>
          ))}
        </div>
      )}
      {status === 'empty' && (
        <div className="flex items-start gap-stack-sm px-stack-sm py-stack-xs">
          <SearchXIcon aria-hidden className="size-icon-sm shrink-0 text-fg-muted" />
          <p className="type-body-sm text-fg-secondary">
            {t('No matches for “{q}”.', { q })} <span className="text-fg-muted">{t('Press Enter to search every listing.')}</span>
          </p>
        </div>
      )}
      {status === 'error' && (
        <p className="px-stack-sm py-stack-xs type-body-sm text-fg-secondary">
          {t('Suggestions didn’t load.')} <span className="text-fg-muted">{t('Press Enter to search anyway.')}</span>
        </p>
      )}

      {showClearRecent && (
        <Button type="button" variant="link" size="sm" className="mx-stack-sm self-start text-fg" onClick={onClearRecent}>
          {t('Clear recent searches')}
        </Button>
      )}
    </div>
  );
}
