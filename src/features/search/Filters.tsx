import { useEffect, useId, useState, type FormEvent, type ReactNode } from 'react';
import { FilterIcon } from '@worldstreet/icons';
import { Link, useNavigate } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { localFetch } from '@ws/compat/localApi';
import { rules } from '@ws/config/marketplace-rules';
import type { Category } from '@ws/lib/data/types';
import { formatCount } from '@ws/lib/format';
import { clearAll } from '@ws/lib/search/filter-labels';
import { MULTI_GROUPS, WITHIN_OPTIONS, type FilterKey, type Filters } from '@ws/lib/search/filters';
import { first, hrefSet, type SearchParams } from '@ws/lib/search/params';
import { RADII, radiusLabel, radiusParam, type Radius } from '@ws/lib/search/radius';
import { t, tn } from '@/shared/i18n';

/* The filters, all of which end up in the URL. Beside the results on desktop, ticking
   applies straight away; in the phone sheet choices are held until "Show N results",
   whose number follows them. Counts include every other filter, and an option that
   would find nothing is disabled unless it is already chosen. */

const PATH = '/search';

export type FilterProps = {
  filters: Filters;
  facets: ReadonlyMap<FilterKey, ReadonlyMap<string, number>>;
  radius: Radius;
  radiusCounts: ReadonlyMap<Radius, number>;
  total: number;
  categories: readonly Pick<Category, 'id' | 'name'>[];
  params: SearchParams;
};

type Draft = Record<string, string>;

const MULTI = MULTI_GROUPS.map((g) => g.key);

/** The filters in force, as the URL params the form owns. */
function draftOf({ filters, radius }: Pick<FilterProps, 'filters' | 'radius'>): Draft {
  const draft: Draft = { radius: radiusParam(radius), within: filters.within ? String(filters.within) : 'any' };
  draft.min = filters.min !== undefined ? String(filters.min / 100) : '';
  draft.max = filters.max !== undefined ? String(filters.max / 100) : '';
  for (const key of MULTI) draft[key] = (filters[key] ?? []).join(',');
  return draft;
}

/** Empty values and the defaults stay out of the URL. */
const changesOf = (draft: Draft) =>
  Object.fromEntries(
    Object.entries(draft).map(([key, value]) => [
      key,
      value === '' || (key === 'within' && value === 'any') || (key === 'radius' && value === radiusParam(rules.location.defaultRadius)) ? null : value,
    ]),
  );

const nairaShort = (n: number) => (n >= 1_000_000 ? `₦${n / 1_000_000}m` : `₦${n / 1_000}k`);
const presetLabel = ([lo, hi]: readonly [number | null, number | null]) =>
  lo === null ? t('Under {price}', { price: nairaShort(hi!) }) : hi === null ? t('Over {price}', { price: nairaShort(lo) }) : `${nairaShort(lo)}–${nairaShort(hi)}`;

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-stack-xs">
      <legend className="mb-stack-xs type-label font-semibold">{title}</legend>
      {children}
    </fieldset>
  );
}

function Option({ id, label, count, disabled, children }: { id: string; label: string; count?: number; disabled?: boolean; children: ReactNode }) {
  return (
    <div className={cn('flex min-h-control-sm items-center gap-stack-xs', disabled && 'opacity-disabled')}>
      {children}
      <Label htmlFor={id} className="min-w-0 flex-1 font-normal">{label}</Label>
      {count !== undefined && <span className="type-caption text-fg-muted tabular-nums">{formatCount(count)}</span>}
    </div>
  );
}

function FilterForm({ draft, onChange, onSubmit, categoryHref, footer, onNavigate, ...props }: FilterProps & {
  draft: Draft;
  /** `settled` is false while a price is still being typed. */
  onChange: (next: Draft, settled: boolean) => void;
  onSubmit: () => void;
  categoryHref: (changes: Record<string, string | null>) => string;
  footer: ReactNode;
  onNavigate?: () => void;
}) {
  const id = useId();
  const { filters, facets, radiusCounts, categories } = props;
  const count = (key: FilterKey, value: string) => facets.get(key)?.get(value) ?? 0;
  const catCounts = categories.map((c) => ({ ...c, n: count('cat', c.id) })).filter((c) => c.n > 0 || c.id === filters.cat);
  const set = (key: string, value: string, settled = true) => onChange({ ...draft, [key]: value }, settled);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit();
  };
  const category = (label: string, cat: string | null, current: boolean, n?: number) => (
    <li key={label}>
      <Link
        to={categoryHref({ cat })}
        onClick={onNavigate}
        aria-current={current ? 'true' : undefined}
        className={cn('flex min-h-control-sm items-center justify-between gap-stack-xs rounded-xs type-body-sm hover:underline', current ? 'font-semibold text-brand-text' : 'text-fg-secondary')}
      >
        {label}
        {n !== undefined && <span className="type-caption text-fg-muted tabular-nums">{formatCount(n)}</span>}
      </Link>
    </li>
  );

  return (
    <form onSubmit={submit} aria-label={t('Filters')} className="flex flex-col gap-stack-lg">
      <Group title={t('Category')}>
        <ul>
          {category(t('All categories'), null, !filters.cat)}
          {catCounts.map((c) => category(c.name, c.id, filters.cat === c.id, c.n))}
        </ul>
      </Group>

      <Group title={t('Price')}>
        <div className="flex flex-wrap gap-stack-xs">
          {rules.search.pricePresets.map((p) => (
            <Button key={presetLabel(p)} asChild variant="secondary" size="xs">
              <Link to={categoryHref({ min: p[0] === null ? null : String(p[0]), max: p[1] === null ? null : String(p[1]) })} onClick={onNavigate}>
                {presetLabel(p)}
              </Link>
            </Button>
          ))}
        </div>
        <div className="grid grid-cols-2 items-end gap-stack-xs">
          {(['min', 'max'] as const).map((key) => (
            <div key={key} className="flex min-w-0 flex-col gap-1">
              <Label htmlFor={`${id}-${key}`}>{key === 'min' ? t('Min (₦)') : t('Max (₦)')}</Label>
              <Input id={`${id}-${key}`} type="number" inputMode="numeric" min={0} step={1} value={draft[key]} onChange={(e) => set(key, e.target.value, false)} />
            </div>
          ))}
          <Button type="submit" variant="secondary" size="sm" className="col-span-2">{t('Go')}</Button>
        </div>
      </Group>

      <Group title={t('Distance')}>
        <RadioGroup value={draft.radius} onValueChange={(v) => set('radius', v)} aria-label={t('Distance')} className="gap-0">
          {RADII.map((r) => {
            const value = radiusParam(r);
            return (
              <Option key={value} id={`${id}-radius-${value}`} label={r === null ? t('Everywhere') : t('Within {distance}', { distance: radiusLabel(r) })} count={radiusCounts.get(r) ?? 0}>
                <RadioGroupItem id={`${id}-radius-${value}`} value={value} />
              </Option>
            );
          })}
        </RadioGroup>
      </Group>

      {MULTI_GROUPS.map((g) => {
        const chosen = draft[g.key] ? draft[g.key].split(',') : [];
        return (
          <Group key={g.key} title={g.label}>
            {g.options.map((o) => {
              const n = count(g.key, o.value);
              const on = chosen.includes(o.value);
              const optionId = `${id}-${g.key}-${o.value}`;
              return (
                <Option key={o.value} id={optionId} label={o.label} count={n} disabled={n === 0 && !on}>
                  <Checkbox
                    id={optionId}
                    checked={on}
                    disabled={n === 0 && !on}
                    onCheckedChange={(next) => set(g.key, (next === true ? [...chosen, o.value] : chosen.filter((v) => v !== o.value)).join(','))}
                  />
                </Option>
              );
            })}
          </Group>
        );
      })}

      <Group title={t('Listed within')}>
        <RadioGroup value={draft.within} onValueChange={(v) => set('within', v)} aria-label={t('Listed within')} className="gap-0">
          <Option id={`${id}-within-any`} label={t('Any time')}>
            <RadioGroupItem id={`${id}-within-any`} value="any" />
          </Option>
          {WITHIN_OPTIONS.map((o) => {
            const n = count('within', String(o.value));
            const off = n === 0 && filters.within !== o.value;
            return (
              <Option key={o.value} id={`${id}-within-${o.value}`} label={o.label} count={n} disabled={off}>
                <RadioGroupItem id={`${id}-within-${o.value}`} value={String(o.value)} disabled={off} />
              </Option>
            );
          })}
        </RadioGroup>
      </Group>
      {footer}
    </form>
  );
}

/** Beside the results: a tick or a choice applies at once, a typed price on "Go". */
export function FilterRail(props: FilterProps) {
  const navigate = useNavigate();
  const [draft, setDraft] = useState(() => draftOf(props));
  const apply = (next: Draft) => navigate(hrefSet(PATH, props.params, changesOf(next)));
  return (
    <FilterForm
      {...props}
      draft={draft}
      onChange={(next, settled) => {
        setDraft(next);
        if (settled) apply(next);
      }}
      onSubmit={() => apply(draft)}
      categoryHref={(changes) => hrefSet(PATH, props.params, changes)}
      footer={null}
    />
  );
}

/** The phone's "Filters" button and the sheet behind it. */
export function FilterSheet({ applied, ...props }: FilterProps & { applied: number }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(() => draftOf(props));
  const [total, setTotal] = useState(props.total);
  const href = hrefSet(PATH, props.params, changesOf(draft));
  const q = first(props.params.q);

  useEffect(() => {
    if (!open) return;
    const ctrl = new AbortController();
    const timer = setTimeout(() => {
      localFetch(`/api/search-count?${href.split('?')[1] ?? ''}`, { signal: ctrl.signal })
        .then((r) => r.json())
        .then((d: { total: number }) => setTotal(d.total))
        .catch(() => {});
    }, 250);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [open, href, q]);

  const close = () => setOpen(false);
  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        if (next) {
          setDraft(draftOf(props));
          setTotal(props.total);
        }
        setOpen(next);
      }}
    >
      <SheetTrigger asChild>
        <Button type="button" variant="secondary" size="sm">
          <FilterIcon />
          {t('Filters')}
          {applied > 0 && (
            <Badge>
              {applied}
              <span className="sr-only"> {t('applied')}</span>
            </Badge>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent side="right" aria-describedby={undefined} className="w-full gap-0 bg-canvas">
        <SheetHeader>
          <SheetTitle>{t('Filters')}</SheetTitle>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto px-card-sm">
          <FilterForm
            {...props}
            draft={draft}
            onChange={(next) => setDraft(next)}
            onSubmit={() => {
              navigate(href);
              close();
            }}
            categoryHref={(changes) => hrefSet(PATH, props.params, changes)}
            onNavigate={close}
            footer={
              <div className="sticky bottom-0 flex gap-stack-sm bg-canvas py-card-sm">
                <Button asChild variant="ghost">
                  <Link to={hrefSet(PATH, props.params, clearAll())} onClick={close}>{t('Clear all')}</Link>
                </Button>
                <Button type="submit" className="flex-1">
                  {tn(total, 'Show {n} result', 'Show {n} results')}
                </Button>
              </div>
            }
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}
