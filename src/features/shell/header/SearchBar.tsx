import {
  startTransition, useDeferredValue, useEffect, useId, useRef, useState, type FocusEvent, type FormEvent, type KeyboardEvent,
} from 'react';
import { flushSync } from 'react-dom';
import { Popover } from 'radix-ui';
import { SearchIcon } from '@worldstreet/icons';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { SearchInput } from '@/components/ui/search-input';
import { localFetch } from '@ws/compat/localApi';
import { rules } from '@ws/config/marketplace-rules';
import { useProhibited } from '@ws/features/search/prohibited';
import { addRecentSearch, clearRecentSearches, removeRecentSearch, useRecentSearches } from '@ws/features/search/recent';
import { parseRadius, radiusParam } from '@ws/lib/search/radius';
import type { Suggestion } from '@ws/lib/search/suggest';
import { suggestionMatch } from '@ws/lib/search/words';
import { t } from '@/shared/i18n';
import { SearchSuggestions, type SearchOption, type SuggestStatus } from './SearchSuggestions';

const isPhone = () => window.matchMedia('(max-width: 767px)').matches;
const isLink = (o: SearchOption): o is Extract<SearchOption, { href: string }> => 'href' in o;

type Props = { trending: readonly string[] };

export function SearchBar({ trending }: Props) {
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const prohibited = useProhibited();
  const q = pathname === '/search' ? (params.get('q') ?? '') : '';
  const cat = pathname === '/search' ? (params.get('cat') ?? '') : '';
  const radius = parseRadius(params.get('radius') ?? undefined);
  const blocked = prohibited !== null && prohibited === q;
  return (
    <SearchCombobox
      key={`${q}|${cat}`}
      defaultValue={q}
      radius={radius === rules.location.defaultRadius ? undefined : radiusParam(radius)}
      trending={blocked ? [] : trending}
      suggestions={!blocked}
    />
  );
}

type Live = { for: string; items: readonly Suggestion[]; failed: boolean };

function SearchCombobox({ defaultValue, radius, trending, suggestions }: Props & {
  defaultValue: string;
  radius?: string;
  suggestions: boolean;
}) {
  const id = useId();
  const listId = `${id}-list`;
  const navigate = useNavigate();
  const formRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [typed, setTyped] = useState(defaultValue);
  const [value, setValue] = useState(defaultValue);
  const deferred = useDeferredValue(typed);
  const pickedCat = useRef('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [live, setLive] = useState<Live>({ for: '', items: [], failed: false });
  const recents = useRecentSearches();

  const q = deferred.trim();
  const typing = suggestions && q.length >= rules.search.minChars;

  useEffect(() => {
    if (!typing) return;
    const ctrl = new AbortController();
    const timer = setTimeout(() => {
      const max = isPhone() ? rules.search.maxSuggestionsPhone : rules.search.maxSuggestions;
      localFetch(`/api/suggest?q=${encodeURIComponent(q)}&max=${max}`, { signal: ctrl.signal })
        .then((r) => {
          if (!r.ok) throw new Error(String(r.status));
          return r.json() as Promise<{ items: Suggestion[] }>;
        })
        .then((d) => startTransition(() => setLive({ for: q, items: d.items, failed: false })))
        .catch(() => {
          if (!ctrl.signal.aborted) startTransition(() => setLive({ for: q, items: [], failed: true }));
        });
    }, rules.search.debounceMs);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [q, typing]);

  const lower = q.toLowerCase();
  const fits = (term: string) => term.toLowerCase() !== lower && suggestionMatch(term, deferred) !== null;
  const recent: SearchOption[] = suggestions
    ? recents.filter(fits).slice(0, typing ? 2 : rules.search.recentShown).map((term) => ({ kind: 'recent', term }))
    : [];
  const seen = new Set(recent.map((o) => o.term.toLowerCase()));
  const toOption = (s: Suggestion): SearchOption =>
    s.kind === 'category' ? { kind: 'category', term: s.text, cat: s.cat, name: s.name }
      : s.kind === 'query' ? { kind: 'query', term: s.text }
        : { kind: s.kind, term: s.text, href: s.href };
  const arrived = typing && live.for === q;
  const extra: SearchOption[] = !suggestions
    ? []
    : typing
      ? arrived ? live.items.map(toOption).filter((o) => o.kind !== 'query' || !seen.has(o.term.toLowerCase())) : []
      : trending.filter((term) => fits(term) && !seen.has(term.toLowerCase())).slice(0, rules.search.trendingShown).map((term) => ({ kind: 'trending', term }));
  const options = [...recent, ...extra];

  const status: SuggestStatus = !typing ? 'idle'
    : !arrived ? 'loading'
      : live.failed ? 'error'
        : options.length === 0 ? 'empty' : 'idle';
  const expanded = open && (options.length > 0 || status !== 'idle');

  const close = () => {
    setOpen(false);
    setActive(-1);
  };
  const highlight = (i: number) => {
    setActive(i);
    setValue(i >= 0 && !isLink(options[i]) ? options[i].term : typed);
  };
  const choose = (o: SearchOption) => {
    if (isLink(o)) {
      close();
      inputRef.current?.blur();
      navigate(o.href);
      return;
    }
    flushSync(() => {
      setTyped(o.term);
      setValue(o.term);
    });
    if (o.kind === 'category') pickedCat.current = o.cat;
    formRef.current?.requestSubmit();
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const field = inputRef.current?.value ?? value;
    if (suggestions) addRecentSearch(field);
    close();
    inputRef.current?.blur();
    const query = new URLSearchParams();
    if (pickedCat.current) query.set('cat', pickedCat.current);
    pickedCat.current = '';
    query.set('q', field);
    if (radius) query.set('radius', radius);
    navigate(`/search?${query}`);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (options.length === 0) return;
      setOpen(true);
      const step = e.key === 'ArrowDown' ? 1 : -1;
      highlight(((active + 1 + step + options.length + 1) % (options.length + 1)) - 1);
    } else if (e.key === 'Escape') {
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
      setTyped(value);
      setActive(-1);
    }
  };

  const onBlur = (e: FocusEvent<HTMLFormElement>) => {
    const next = e.relatedTarget as HTMLElement | null;
    if (!e.currentTarget.contains(next)) close();
  };

  const optionId = (i: number) => `${id}-opt-${i}`;

  return (
    <form ref={formRef} role="search" aria-label={t('Search WorldStore')} onSubmit={submit} onBlur={onBlur} className="flex w-full items-center gap-stack-sm">
      <Popover.Root open={expanded}>
        <Popover.Anchor asChild>
          <div className="min-w-0 flex-1">
            <SearchInput
              ref={inputRef}
              id="site-search"
              name="q"
              size="lg"
              value={value}
              submitLabel={t('Search')}
              submitIcon={<SearchIcon aria-hidden />}
              submitLabelClassName="max-lg:sr-only"
              className={value ? 'max-lg:pe-28' : 'max-lg:pe-16'}
              onChange={(e) => {
                setTyped(e.target.value);
                setValue(e.target.value);
                setOpen(true);
                setActive(-1);
              }}
              onFocus={() => setOpen(true)}
              onKeyDown={onKeyDown}
              role="combobox"
              aria-label={t('Search products, brands and sellers')}
              aria-autocomplete="list"
              aria-expanded={expanded}
              aria-controls={listId}
              aria-activedescendant={expanded && active >= 0 && active < options.length ? optionId(active) : undefined}
              placeholder={t('Search products, brands and sellers…')}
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
            onMouseDown={(e) => e.preventDefault()}
            className="z-popover max-h-[var(--radix-popover-content-available-height)] w-[var(--radix-popover-trigger-width)] overflow-y-auto overscroll-contain rounded-panel bg-popover p-stack-xs text-fg shadow-overlay max-md:h-dvh max-md:w-screen max-md:rounded-none"
          >
            <SearchSuggestions
              listId={listId}
              optionId={optionId}
              options={options}
              active={active}
              typed={deferred}
              status={status}
              showClearRecent={recent.length > 0 && !typing}
              onHover={setActive}
              onChoose={choose}
              onRemoveRecent={(term) => {
                removeRecentSearch(term);
                setActive(-1);
              }}
              onClearRecent={clearRecentSearches}
            />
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
          {t('Cancel')}
        </Button>
      )}
    </form>
  );
}
