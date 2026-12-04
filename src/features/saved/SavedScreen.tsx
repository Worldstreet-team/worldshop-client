import { useState } from 'react';
import { Heart, SearchNormal, Shop, Trash } from 'reicon-react';
import { Link, useNavigate } from 'react-router-dom';
import { Skeleton } from '@/components/app/skeleton';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from '@/components/ui/toast';
import { EmptyState } from '@/features/marketplace/EmptyState';
import { ListingTile } from '@/features/marketplace/ListingTile';
import { useSpaLinks } from '@/features/shell/useSpaLinks';
import { rules } from '@ws/config/marketplace-rules';
import { searchTotal } from '@ws/features/alerts/AlertsWatcher';
import { setItemAlert, setSearchAlert } from '@ws/features/alerts/model';
import { updateAlerts, useAlerts } from '@ws/features/alerts/store';
import { unsaveSearch, useSavedSearches } from '@ws/features/saved/searches';
import { unsaveListing, useSavedEntries } from '@ws/features/saved/store';
import { useListings } from '@ws/features/saved/useListings';
import type { Anchor } from '@ws/lib/areas';
import type { ListingWithSeller } from '@ws/lib/data/types';
import { plural, timeAgo } from '@ws/lib/format';
import { formatCurrency, kobo } from '@ws/lib/money';

export type SavedTab = 'listings' | 'sellers' | 'searches';

/** Kept on this device until accounts exist. */
export function SavedScreen({ tab, anchor }: { tab: SavedTab; anchor: Anchor }) {
  const navigate = useNavigate();
  return (
    <div className="flex flex-col gap-stack-lg">
      <h1 className="type-heading-1">Saved</h1>
      <Tabs value={tab} onValueChange={(next) => navigate(next === 'listings' ? '/saved' : `/saved?tab=${next}`, { preventScrollReset: true })}>
        <TabsList variant="line" aria-label="Saved">
          <TabsTrigger value="listings">Listings</TabsTrigger>
          <TabsTrigger value="sellers">Sellers</TabsTrigger>
          <TabsTrigger value="searches">Searches</TabsTrigger>
        </TabsList>
        <TabsContent value="listings"><Listings anchor={anchor} /></TabsContent>
        <TabsContent value="sellers">
          <EmptyState icon={<Shop />} title="No sellers saved yet">
            Following a seller comes with shop pages, in Phase 3 of the build. You&apos;ll see their new listings here.
          </EmptyState>
        </TabsContent>
        <TabsContent value="searches"><Searches /></TabsContent>
      </Tabs>
    </div>
  );
}

const grid = 'grid grid-cols-2 items-start gap-stack-grid md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5';

function Listings({ anchor }: { anchor: Anchor }) {
  const entries = useSavedEntries();
  const listings = useListings(entries.map((e) => e.id));
  const onLinkClick = useSpaLinks();

  if (entries.length === 0) {
    return (
      <EmptyState icon={<Heart />} title="Nothing saved yet" action={<Button asChild><Link to="/">Start browsing</Link></Button>}>
        Tap the heart on any listing to keep it here and see when its price drops.
      </EmptyState>
    );
  }
  if (listings === null) {
    return (
      <div role="status" aria-label="Loading saved listings" className={grid}>
        {entries.slice(0, 4).map((e) => <Skeleton key={e.id} className="aspect-square h-auto" />)}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-stack-md">
      <p className="text-fg-muted">{plural(entries.length, 'saved listing')}</p>
      <ul onClick={onLinkClick} className={grid} aria-label="Saved listings">
        {entries.map((e) => {
          const l = listings.find((x) => x.id === e.id);
          if (!l) {
            return (
              <li key={e.id} className="flex flex-col items-start gap-stack-sm rounded-card bg-surface-default p-card-sm">
                <p>This listing was removed by the seller.</p>
                <Button type="button" variant="ghost" size="sm" onClick={() => unsaveListing(e.id)}>
                  <Trash />
                  Remove from Saved
                </Button>
              </li>
            );
          }
          // Sold and ended listings stay, marked, so the buyer knows what became of them.
          const ended = l.status === 'sold' ? 'Sold' : l.status === 'ended' ? 'Ended' : l.status === 'paused' ? 'Paused by the seller' : null;
          const drop = e.price_minor !== undefined && e.price_minor > l.price_minor ? e.price_minor - l.price_minor : 0;
          return (
            <li key={e.id} className="flex min-w-0 flex-col gap-stack-xs">
              {(ended || drop > 0) && (
                <Badge variant={ended ? 'secondary' : 'success'} className="self-start">{ended ?? `Price dropped ${formatCurrency(kobo(drop))}`}</Badge>
              )}
              <ListingTile listing={l} anchor={anchor} />
              {rules.flags.alerts && l.status !== 'sold' && l.status !== 'ended' && <ItemAlertSwitch listing={l} />}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Opt-in: price drop while it's live, back in stock while it isn't. */
function ItemAlertSwitch({ listing }: { listing: ListingWithSeller }) {
  const alert = useAlerts().items.find((a) => a.id === listing.id);
  const kind = listing.status === 'live' ? 'price_drop' : 'back_in_stock';
  return (
    <label className="flex items-center gap-stack-xs type-caption text-fg-muted">
      <Switch
        checked={alert?.[kind] ?? false}
        onCheckedChange={(on) => updateAlerts((a) => setItemAlert(a, { id: listing.id, price_minor: listing.price_minor, status: listing.status }, kind, on))}
      />
      {kind === 'price_drop' ? 'Alert me if the price drops' : 'Alert me when it’s back'}
    </label>
  );
}

function Searches() {
  const searches = useSavedSearches();
  if (searches.length === 0) {
    return (
      <EmptyState icon={<SearchNormal />} title="No saved searches" action={<Button asChild><Link to="/search">Search</Link></Button>}>
        Use “Save this search” on any results page to come back to it in one tap.
      </EmptyState>
    );
  }
  return (
    <div className="flex max-w-3xl flex-col gap-stack-md">
      <p className="text-fg-muted">{plural(searches.length, 'saved search', 'saved searches')}</p>
      <ul aria-label="Saved searches" className="flex flex-col gap-stack-sm">
        {searches.map((s) => (
          <li key={s.href} className="flex flex-wrap items-center gap-stack-md">
            <Link to={s.href} className="group flex min-w-0 flex-1 items-center gap-stack-sm">
              <SearchNormal aria-hidden className="size-icon-sm shrink-0 text-fg-muted" />
              <span className="flex min-w-0 flex-col">
                <span className="type-label group-hover:underline">{s.label}</span>
                <span className="type-caption text-fg-muted">Saved {timeAgo(s.at).long}</span>
              </span>
            </Link>
            {rules.flags.alerts && <SearchAlertSwitch href={s.href} label={s.label} />}
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={`Remove saved search ${s.label}`}
              onClick={() => {
                unsaveSearch(s.href);
                updateAlerts((a) => setSearchAlert(a, s.href, s.label, false, 0));
              }}
            >
              <Trash />
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SearchAlertSwitch({ href, label }: { href: string; label: string }) {
  const on = useAlerts().searches.some((s) => s.href === href);
  const [busy, setBusy] = useState(false);
  const toggle = async (next: boolean) => {
    if (!next) return updateAlerts((a) => setSearchAlert(a, href, label, false, 0));
    setBusy(true);
    try {
      const total = await searchTotal(href);
      updateAlerts((a) => setSearchAlert(a, href, label, true, total));
    } catch {
      toast.error('Couldn’t turn on the alert. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  };
  return (
    <label className="flex items-center gap-stack-xs type-caption text-fg-muted">
      <Switch checked={on} disabled={busy} onCheckedChange={(next) => void toggle(next)} />
      <span>New matches<span className="sr-only"> for {label}</span></span>
    </label>
  );
}
