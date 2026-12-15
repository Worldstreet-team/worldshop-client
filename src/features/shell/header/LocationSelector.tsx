import { useDeferredValue, useEffect, useId, useRef, useState, useTransition, type KeyboardEvent } from 'react';
import { Popover } from 'radix-ui';
import { CheckIcon, ChevronDownIcon, GlobeHemisphereWestIcon, LocateFixedIcon, MapPinIcon } from '@worldstreet/icons';
import { useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { SearchInput } from '@/components/ui/search-input';
import { cn } from '@/lib/utils';
import { setLocation } from '@ws/features/location/actions';
import { getAnchor } from '@ws/features/location/server';
import { AREAS, nearestArea, type Anchor } from '@ws/lib/areas';
import { haversineKm } from '@ws/lib/geo';
import { parseRadius, radiusParam } from '@ws/lib/search/radius';
import { t } from '@/shared/i18n';

const SERVED_KM = 150;

type Chosen = { anchor: Anchor; inferred: boolean };
type Status = { kind: 'idle' | 'locating' | 'error'; text: string };

const IDLE: Status = { kind: 'idle', text: '' };

export function LocationSelector({ variant = 'bar', className }: { variant?: 'bar' | 'chip'; className?: string }) {
  const { pathname, search, key } = useLocation();
  const [chosen, setChosen] = useState<Chosen | null>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const filter = useDeferredValue(query);
  const [status, setStatus] = useState<Status>(IDLE);
  const [pending, startTransition] = useTransition();
  const listRef = useRef<HTMLDivElement>(null);
  const headingId = useId();

  useEffect(() => {
    void getAnchor().then(setChosen);
  }, [key]);

  const radius = parseRadius(new URLSearchParams(search).get('radius') ?? undefined);
  const place = chosen?.anchor.label ?? t('Nigeria');

  const pick = (area: Anchor) => {
    const form = new FormData();
    form.set('area', area.id);
    form.set('radius', radiusParam(radius));
    form.set('return', pathname + search);
    startTransition(async () => {
      await setLocation(form);
      setOpen(false);
    });
  };

  const locate = () => {
    setStatus({ kind: 'locating', text: t('Finding your area…') });
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const point = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        const nearest = nearestArea(point);
        if (haversineKm(point, nearest) > SERVED_KM) {
          setStatus({ kind: 'error', text: t('WorldStore isn’t in your area yet. Choose the nearest city below.') });
          return;
        }
        setStatus(IDLE);
        pick(nearest);
      },
      (err) => setStatus({
        kind: 'error',
        text: err.code === err.PERMISSION_DENIED
          ? t('Location is blocked for this site. Allow it in your browser, or choose an area below.')
          : t('Couldn’t get your location. Choose an area below.'),
      }),
      { maximumAge: 600_000, timeout: 10_000 },
    );
  };

  const needle = filter.trim().toLowerCase();
  const matches = AREAS.filter((a) => !needle || a.label.toLowerCase().includes(needle) || a.city.toLowerCase().includes(needle));
  const cities = [...new Set(matches.map((a) => a.city))].map((city) => ({ city, areas: matches.filter((a) => a.city === city) }));
  const current = (a: Anchor) => chosen?.anchor.id === a.id;

  const move = (e: KeyboardEvent, from: HTMLElement | null) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const all = [...(listRef.current?.querySelectorAll<HTMLButtonElement>('[role="radio"]') ?? [])];
    if (!all.length) return;
    e.preventDefault();
    const at = from ? all.indexOf(from as HTMLButtonElement) : -1;
    const next = e.key === 'ArrowDown' ? Math.min(at + 1, all.length - 1) : at <= 0 ? -1 : at - 1;
    if (next < 0) listRef.current?.closest('[data-slot="location-panel"]')?.querySelector<HTMLInputElement>('input')?.focus();
    else all[next].focus();
  };

  const choice = (label: string, selected: boolean, onSelect: () => void, keyName: string) => (
    <button
      key={keyName}
      type="button"
      role="radio"
      aria-checked={selected}
      disabled={pending}
      onClick={onSelect}
      onKeyDown={(e) => move(e, e.currentTarget)}
      className={cn(
        'flex h-control-md w-full cursor-pointer items-center gap-stack-sm rounded-control px-stack-sm text-start type-body-sm text-fg transition-colors duration-fast focus-ring-inset motion-reduce:transition-none disabled:cursor-wait',
        selected ? 'bg-brand-solid text-brand-on-solid' : 'hover:bg-surface-strong',
      )}
    >
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {selected && <CheckIcon aria-hidden className="size-icon-sm shrink-0" />}
    </button>
  );

  return (
    <Popover.Root
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) {
          setQuery('');
          setStatus(IDLE);
        }
      }}
    >
      <Popover.Trigger asChild>
        <button
          type="button"
          data-header-icon=""
          aria-label={t('Location: {place}. Change', { place })}
          className={cn(
            'group flex shrink-0 cursor-pointer items-center gap-icon-gap rounded-control text-start text-fg transition-colors duration-fast hover:bg-surface-hover motion-reduce:transition-none',
            variant === 'bar' ? 'h-control-lg px-stack-xs' : 'h-control-sm px-1 type-label-sm',
            className,
          )}
        >
          <MapPinIcon aria-hidden className="size-icon-md shrink-0 text-brand-text" />
          {variant === 'bar' ? (
            <span className="flex min-w-0 flex-col leading-none max-lg:sr-only">
              <span className="type-caption text-fg-muted">{t('Shopping near')}</span>
              <span className="max-w-32 truncate type-label">{place}</span>
            </span>
          ) : (
            <span className="min-w-0 truncate">
              <span className="text-fg-muted">{t('Shopping near')} </span>
              {place}
            </span>
          )}
          <ChevronDownIcon aria-hidden className="size-glyph-sm shrink-0 text-fg-muted transition-transform duration-standard group-data-[state=open]:rotate-180 motion-reduce:transition-none" />
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          data-slot="location-panel"
          align="start"
          sideOffset={8}
          collisionPadding={8}
          aria-labelledby={headingId}
          className="z-popover flex max-h-[min(36rem,80dvh)] w-80 max-w-[calc(100vw-1rem)] flex-col gap-stack-sm overflow-hidden rounded-panel bg-popover p-card-sm text-fg shadow-overlay"
        >
          <div className="flex flex-col gap-1">
            <h2 id={headingId} className="type-heading-4">{t('Choose your location')}</h2>
            <p className="type-body-sm text-fg-muted">
              {t('Items and sellers near your area show first, and search can keep to a distance from it.')}
              {chosen?.inferred ? ` ${t('{place} is a guess from your connection.', { place: chosen.anchor.label })}` : ''}
            </p>
          </div>

          {'geolocation' in navigator && (
            <Button type="button" variant="secondary" className="justify-start" onClick={locate} disabled={pending || status.kind === 'locating'} aria-busy={status.kind === 'locating' || undefined}>
              <LocateFixedIcon aria-hidden className={cn(status.kind === 'locating' && 'animate-pulse motion-reduce:animate-none')} />
              {status.kind === 'locating' ? t('Finding your area…') : t('Use my current location')}
            </Button>
          )}
          <p role="status" className={cn('type-caption', status.kind === 'error' ? 'text-error-text' : 'text-fg-muted', !status.text && 'sr-only')}>
            {pending ? t('Updating results…') : status.text}
          </p>

          <SearchInput
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => move(e, null)}
            aria-label={t('Search for a city or area')}
            placeholder={t('Search city or area')}
            autoComplete="off"
          />

          <div ref={listRef} role="radiogroup" aria-labelledby={headingId} className="-mx-stack-xs flex min-h-0 flex-col gap-stack-xs overflow-y-auto overscroll-contain px-stack-xs">
            {cities.map(({ city, areas }) => (
              <div key={city} role="group" aria-label={city} className="flex flex-col">
                <p aria-hidden className="flex items-center gap-icon-gap px-stack-sm py-1 type-overline text-fg-muted">
                  <GlobeHemisphereWestIcon aria-hidden className="size-glyph-xs" />
                  {city}
                </p>
                {areas.map((a) => choice(a.label === city ? t('{city} (all areas)', { city }) : a.label, current(a), () => pick(a), a.id))}
              </div>
            ))}
            {cities.length === 0 && (
              <p className="px-stack-sm py-stack-xs type-body-sm text-fg-muted">{t('No area called “{q}” yet. Try the nearest city.', { q: filter.trim() })}</p>
            )}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
