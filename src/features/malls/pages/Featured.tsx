import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FeaturedIcon } from '@worldstreet/icons';
import { Skeleton } from '@/components/app/skeleton';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/features/marketplace/EmptyState';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { cn } from '@/lib/utils';
import { mallService } from '@/features/malls/api';
import { type Listing } from '@/features/stores/api';
import { firstImage, priceLabel } from '@/features/listings/model';
import { imageFallback, PRODUCT_PLACEHOLDER } from '@/shared/utils/imageFallback';
import { toApiError } from '@/shared/lib/api';
import { useUIStore } from '@/shared/store/uiStore';

const MAX_FEATURED = 12;

const keyOf = (ids: Iterable<string>) => [...ids].sort().join(',');

type SaveState = 'clean' | 'pending' | 'saving' | 'error';

interface PoolItem extends Listing {
  substoreName: string;
}

export default function MallFeatured() {
  const [pool, setPool] = useState<PoolItem[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [saveState, setSaveState] = useState<SaveState>('clean');
  const addToast = useUIStore((s) => s.addToast);
  usePageTitle('Featured products · Mall');

  const savedKeyRef = useRef('');
  const selectedRef = useRef<Set<string>>(new Set());
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const load = useCallback(async () => {
    try {
      const [mallRes, listingsRes] = await Promise.all([
        mallService.getMyMall(),
        mallService.listMallListings({ status: 'PUBLISHED' }),
      ]);
      const items = listingsRes.data.map((l) => ({ ...l, substoreName: l.store.name }));
      setPool(items);

      const poolIds = new Set(items.map((l) => l.id));
      const seed = new Set((mallRes.data.featuredListingIds ?? []).filter((id) => poolIds.has(id)));
      setSelected(seed);
      selectedRef.current = seed;
      savedKeyRef.current = keyOf(seed);
    } catch (err: unknown) {
      addToast({ type: 'error', message: toApiError(err, 'Failed to load your listings').message });
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    load();
  }, [load]);

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        if (next.size >= MAX_FEATURED) {
          addToast({ type: 'error', message: `You can feature at most ${MAX_FEATURED} products` });
          return prev;
        }
        next.add(id);
      }
      return next;
    });
  };

  const persist = useCallback(
    async (ids: string[]) => {
      setSaveState('saving');
      try {
        await mallService.setFeatured(ids);
        savedKeyRef.current = keyOf(ids);
        setSaveState((prev) =>
          prev === 'saving' && keyOf(selectedRef.current) === savedKeyRef.current ? 'clean' : prev,
        );
      } catch (err: unknown) {
        setSaveState('error');
        addToast({ type: 'error', message: toApiError(err, 'Could not save your selection').message });
      }
    },
    [addToast],
  );

  useEffect(() => {
    selectedRef.current = selected;
    if (loading) return;
    if (keyOf(selected) === savedKeyRef.current) return;

    setSaveState('pending');
    timerRef.current = setTimeout(() => persist([...selected]), 700);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [selected, loading, persist]);

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      const ids = [...selectedRef.current];
      if (keyOf(ids) !== savedKeyRef.current) {
        mallService.setFeatured(ids).catch(() => {});
      }
    },
    [],
  );

  useEffect(() => {
    if (saveState !== 'pending' && saveState !== 'saving') return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [saveState]);

  const bySubstore = useMemo(() => {
    const groups = new Map<string, PoolItem[]>();
    for (const item of pool) {
      const list = groups.get(item.substoreName) ?? [];
      list.push(item);
      groups.set(item.substoreName, list);
    }
    return [...groups.entries()];
  }, [pool]);

  return (
    <div className="flex flex-col gap-stack-lg">
      <header className="flex flex-wrap items-center justify-between gap-stack-md">
        <div>
          <h1 className="type-heading-1">Featured Products</h1>
          <p className="type-body-sm text-fg-muted">Pick up to {MAX_FEATURED} published listings to headline your mall page. Your choices save automatically.</p>
        </div>
        <div className="flex items-center gap-stack-md">
          <span className="type-caption text-fg-muted tabular-nums">{selected.size}/{MAX_FEATURED} selected</span>
          {saveState === 'error' ? (
            <Button variant="secondary" size="sm" onClick={() => persist([...selected])}>Not saved — retry</Button>
          ) : (
            <span role="status" aria-live="polite" className={cn('type-caption', saveState === 'clean' ? 'text-success-text' : 'text-fg-secondary')}>
              {saveState === 'clean' ? 'All changes saved' : 'Saving…'}
            </span>
          )}
        </div>
      </header>

      {loading ? (
        <div role="status" aria-label="Loading listings"><Skeleton className="h-72" /></div>
      ) : pool.length === 0 ? (
        <EmptyState icon={<FeaturedIcon />} title="Nothing to feature yet">
          Featured products are chosen from your stores' published listings. Publish some listings first, then come back here.
        </EmptyState>
      ) : (
        <div className="flex flex-col gap-section">
          {bySubstore.map(([substoreName, items]) => (
            <section key={substoreName} className="flex flex-col gap-stack-sm">
              <h2 className="type-heading-3">{substoreName}</h2>
              <ul className="grid grid-cols-2 items-start gap-stack-md sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
                {items.map((l) => {
                  const isSelected = selected.has(l.id);
                  return (
                    <li key={l.id}>
                      <button type="button" onClick={() => toggle(l.id)} aria-pressed={isSelected} className="press flex w-full cursor-pointer flex-col items-start gap-stack-xs rounded-panel text-left">
                        <img
                          src={firstImage(l) || PRODUCT_PLACEHOLDER}
                          onError={imageFallback(PRODUCT_PLACEHOLDER)}
                          alt=""
                          loading="lazy"
                          className={cn('aspect-4/3 w-full rounded-panel object-cover', isSelected && 'ring-2 ring-brand-solid ring-offset-2')}
                        />
                        <span className="line-clamp-2 type-label">{l.name}</span>
                        <span className="type-caption text-fg-muted tabular-nums">{priceLabel(l)}</span>
                        {isSelected && <Badge variant="success">Featured</Badge>}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
