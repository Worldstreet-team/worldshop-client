import { useEffect, useId, useRef, useState, type FocusEvent, type FormEvent, type KeyboardEvent } from 'react';
import { flushSync } from 'react-dom';
import { Popover } from 'radix-ui';
import {
  CategoriesIcon, ClockIcon, XCircleIcon, ImageIcon, SearchIcon, StoreIcon, TrendingUpIcon,
} from '@worldstreet/icons';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { SearchInput } from '@/components/ui/search-input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { localFetch } from '@ws/compat/localApi';
import { rules } from '@ws/config/marketplace-rules';
import { useProhibited } from '@ws/features/search/prohibited';
import { addRecentSearch, clearRecentSearches, removeRecentSearch, useRecentSearches } from '@ws/features/search/recent';
import { parseRadius, radiusParam } from '@ws/lib/search/radius';
import type { Suggestion } from '@ws/lib/search/suggest';
import { suggestionMatch } from '@ws/lib/search/words';

/* The header's search (a WAI-ARIA combobox):
   - Empty or one character: recent and trending searches.
   - Two or more: live suggestions after a pause. If they fail, recent searches still show.
   - A category scope select beside the field on desktop.
   - On phones the suggestions fill the screen, with Cancel.
   - Up and down put a search suggestion in the field, Escape puts back what was typed,
     Shift+Delete removes a recent search. */

type Option =
  | { kind: 'recent' | 'trending' | 'query'; term: string }
  | { kind: 'category'; term: string; cat: string; name: string }
  | { kind: 'seller' | 'listing'; term: string; href: string };

const GROUPS: { label: string; kinds: Option['kind'][] }[] = [
  { label: 'Recent searches', kinds: ['recent'] },
  { label: 'Trending', kinds: ['trending'] },
  { label: 'Searches', kinds: ['query', 'category'] },
  { label: 'Sellers', kinds: ['seller'] },
  { label: 'Listings', kinds: ['listing'] },
];

const ICONS = { recent: ClockIcon, trending: TrendingUpIcon, query: SearchIcon, category: CategoriesIcon, seller: StoreIcon, listing: ImageIcon };

const isPhone = () => window.matchMedia('(max-width: 767px)').matches;
const isLink = (o: Option): o is Extract<Option, { href: string }> => 'href' in o;

/** The typed part stays plain and the rest is bold, so the difference stands out. */
function Highlight({ text, typed }: { text: string; typed: string }) {
  const ranges = typed.trim() ? suggestionMatch(text, typed) : null;
  if (!ranges) return <>{text}</>;
  const parts: { s: string; typed: boolean }[] = [];
  let at = 0;
  for (const [start, end] of ranges) {
    if (start > at) parts.push({ s: text.slice(at, start), typed: false });
    if (end > start) parts.push({ s: text.slice(start, end), typed: true });
    at = Math.max(at, end);
  }
  if (at < text.length) parts.push({ s: text.slice(at), typed: false });
  return <>{parts.map((p, i) => (p.typed ? <span key={i}>{p.s}</span> : <b key={i} className="font-semibold">{p.s}</b>))}</>;
}

type Props = { trending: readonly string[]; scopes: readonly { id: string; name: string }[] };

/** On /search it shows the query being viewed; everywhere it keeps a non-default
 *  radius so a new search stays in the same area. */
export function HeaderSearch({ trending, scopes }: Props) {
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const prohibited = useProhibited();
  const q = pathname === '/search' ? (params.get('q') ?? '') : '';
  const cat = pathname === '/search' ? (params.get('cat') ?? '') : '';
  const radius = parseRadius(params.get('radius') ?? undefined);
  const blocked = prohibited !== null && prohibited === q;
  return (
    <SearchBox
      key={`${q}|${cat}`}
      defaultValue={q}
      defaultScope={cat}
      radius={radius === rules.location.defaultRadiusKm ? undefined : radiusParam(radius)}
      trending={blocked ? [] : trending}
      suggestions={!blocked}
      scopes={scopes}
    />
  );
}

function SearchBox({ defaultValue, defaultScope, radius, trending, suggestions, scopes }: Props & {
  defaultValue: string;
  defaultScope: string;
  radius?: string;
  suggestions: boolean;
}) {
  const id = useId();
  const listId = `${id}-list`;
  const navigate = useNavigate();
  const formRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  /** What was typed (filters the list) and what the field shows (follows up and down). */
  const [typed, setTyped] = useState(defaultValue);
  const [value, setValue] = useState(defaultValue);
  const [scope, setScope] = useState(defaultScope);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [live, setLive] = useState<{ for: string; items: Suggestion[] }>({ for: '', items: [] });
  const recents = useRecentSearches();

  const q = typed.trim();
  const typing = suggestions && q.length >= rules.search.minChars;

  useEffect(() => {
    if (!typing) return;
    const ctrl = new AbortController();
    const timer = setTimeout(() => {
      const max = isPhone() ? rules.search.maxSuggestionsPhone : rules.search.maxSuggestions;
      localFetch(`/api/suggest?q=${encodeURIComponent(q)}&max=${max}`, { signal: ctrl.signal })
        .then((r) => (r.ok ? r.json() : { items: [] }))
        .then((d: { items: Suggestion[] }) => setLive({ for: q, items: d.items }))
        .catch(() => {});
    }, rules.search.debounceMs);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [q, typing]);

  const lower = q.toLowerCase();
  const fits = (t: string) => t.toLowerCase() !== lower && suggestionMatch(t, typed) !== null;
  const recent: Option[] = suggestions
    ? recents.filter(fits).slice(0, typing ? 2 : rules.search.recentShown).map((term) => ({ kind: 'recent', term }))
    : [];
  const seen = new Set(recent.map((o) => o.term.toLowerCase()));
  const toOption = (s: Suggestion): Option =>
    s.kind === 'category' ? { kind: 'category', term: s.text, cat: s.cat, name: s.name }
      : s.kind === 'query' ? { kind: 'query', term: s.text }
        : { kind: s.kind, term: s.text, href: s.href };
  const extra: Option[] = !suggestions
    ? []
    : typing
      ? live.for === q ? live.items.map(toOption).filter((o) => o.kind !== 'query' || !seen.has(o.term.toLowerCase())) : []
      : trending.filter((t) => fits(t) && !seen.has(t.toLowerCase())).slice(0, rules.search.trendingShown).map((term) => ({ kind: 'trending', term }));
  const options = [...recent, ...extra];
  const expanded = open && options.length > 0;

  const close = () => {
    setOpen(false);
    setActive(-1);
  };
  const highlight = (i: number) => {
    setActive(i);
    setValue(i >= 0 && !isLink(options[i]) ? options[i].term : typed);
  };
  const choose = (o: Option) => {
    if (isLink(o)) {
      close();
      inputRef.current?.blur();
      navigate(o.href);
      return;
    }
    flushSync(() => {
      setTyped(o.term);
      setValue(o.term);
      if (o.kind === 'category') setScope(o.cat);
    });
    formRef.current?.requestSubmit();
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const field = inputRef.current?.value ?? value;
    if (suggestions) addRecentSearch(field);
    close();
    inputRef.current?.blur();
    const query = new URLSearchParams();
    if (scope) query.set('cat', scope);
    query.set('q', field);
    if (radius) query.set('radius', radius);
    navigate(`/search?${query}`);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (options.length === 0) return;
      setOpen(true);
      // -1 is the typed text; moving past either end comes back to it.
      const step = e.key === 'ArrowDown' ? 1 : -1;
      highlight(((active + 1 + step + options.length + 1) % (options.length + 1)) - 1);
    } else if (e.key === 'Escape') {
      // A native search field clears on Escape; this one never does.
      e.preventDefault();
      if (expanded) {
        setValue(typed);
        close();
      } else inputRef.current?.blur();
    } else if (e.key === 'Enter' && expanded && active >= 0 && options[active] && (isLink(options[active]) || options[active].kind === 'category' || value !== options[active].term)) {
      e.preventDefault();
      choose(options[active]);
    } else if (e.key === 'Delete' && e.shiftKey && expanded && options[active]?.kind === 'recent') {
      e.preventDefault();
      removeRecentSearch(options[active].term);
      setValue(typed);
      setActive(-1);
    } else if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key) && active >= 0) {
      // Editing the highlighted suggestion makes it what was typed.
      setTyped(value);
      setActive(-1);
    }
  };

  const onBlur = (e: FocusEvent<HTMLFormElement>) => {
    const next = e.relatedTarget as HTMLElement | null;
    if (!e.currentTarget.contains(next)) close();
  };

  const optionId = (i: number) => `${id}-opt-${i}`;
  const rows = GROUPS.map((g) => ({ ...g, items: options.map((o, i) => ({ o, i })).filter(({ o }) => g.kinds.includes(o.kind)) }))
    .filter((g) => g.items.length > 0);

  return (
    <form ref={formRef} role="search" aria-label="Search WorldStore" onSubmit={submit} onBlur={onBlur} className="flex w-full items-center gap-stack-sm">
      {scopes.length > 0 && (
        <Select value={scope || 'all'} onValueChange={(v) => setScope(v === 'all' ? '' : v)}>
          <SelectTrigger aria-label="Search in" className="hidden w-44 shrink-0 lg:flex">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {scopes.map((s) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
          </SelectContent>
        </Select>
      )}
      <Popover.Root open={expanded}>
        <Popover.Anchor asChild>
          <div className="min-w-0 flex-1">
            <SearchInput
              ref={inputRef}
              id="site-search"
              name="q"
              value={value}
              submitLabel="Search"
              iconSubmit
              onChange={(e) => {
                setTyped(e.target.value);
                setValue(e.target.value);
                setOpen(true);
                setActive(-1);
              }}
              onFocus={() => setOpen(true)}
              onKeyDown={onKeyDown}
              role="combobox"
              aria-label="Search for anything"
              aria-autocomplete="list"
              aria-expanded={expanded}
              aria-controls={listId}
              aria-activedescendant={expanded && active >= 0 && active < options.length ? optionId(active) : undefined}
              placeholder="Search for anything"
              autoComplete="off"
              enterKeyHint="search"
              maxLength={200}
            />
          </div>
        </Popover.Anchor>
        <Popover.Portal>
          <Popover.Content
            sideOffset={8}
            onOpenAutoFocus={(e) => e.preventDefault()}
            // keeps focus in the field while a row is pressed
            onMouseDown={(e) => e.preventDefault()}
            className="z-popover max-h-[var(--radix-popover-content-available-height)] w-[var(--radix-popover-trigger-width)] overflow-y-auto rounded-panel bg-popover p-stack-xs text-fg shadow-overlay max-md:h-dvh max-md:w-screen max-md:rounded-none"
          >
            <div id={listId} role="listbox" aria-label="Search suggestions" className="flex flex-col gap-stack-sm">
              {rows.map((g) => (
                <div key={g.label} role="group" aria-label={g.label}>
                  <p aria-hidden className="px-stack-sm py-1 type-overline text-fg-muted">{g.label}</p>
                  {g.items.map(({ o, i }) => {
                    const Icon = ICONS[o.kind];
                    return (
                      <div
                        key={`${o.kind}:${o.term}:${'cat' in o ? o.cat : ''}`}
                        id={optionId(i)}
                        role="option"
                        aria-selected={i === active}
                        onMouseMove={() => i !== active && setActive(i)}
                        onClick={() => choose(o)}
                        className={cn('flex min-h-control-md cursor-pointer items-center gap-stack-sm rounded-control px-stack-sm type-body-sm', i === active && 'bg-surface-strong')}
                      >
                        <Icon aria-hidden className="size-icon-sm shrink-0 text-fg-muted" />
                        <span className="min-w-0 flex-1 truncate">
                          <Highlight text={o.term} typed={typed} />
                          {o.kind === 'category' && <span className="text-fg-muted"> in {o.name}</span>}
                        </span>
                        {o.kind === 'recent' && (
                          // Pointer shortcut; keyboard users have Shift+Delete.
                          <span
                            aria-hidden
                            title="Remove from recent searches"
                            className="grid size-control-sm place-items-center text-fg-muted"
                            onClick={(e) => {
                              e.stopPropagation();
                              removeRecentSearch(o.term);
                              setActive(-1);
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
            {recent.length > 0 && !typing && (
              <Button type="button" variant="link" size="sm" className="mx-stack-sm" onClick={clearRecentSearches}>
                Clear recent searches
              </Button>
            )}
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
      {open && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="md:hidden"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            setValue(defaultValue);
            setTyped(defaultValue);
            close();
            inputRef.current?.blur();
          }}
        >
          Cancel
        </Button>
      )}
    </form>
  );
}
