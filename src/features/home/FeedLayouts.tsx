import { useState, type ReactNode } from 'react';
import { ArrowRightIcon, CircleXIcon } from '@worldstreet/icons';
import { Button } from '@/components/ui/button';
import { CarouselContent, CarouselItem } from '@/components/ui/carousel';
import { ListingCard } from '@/features/marketplace/ListingCard';
import { ListingCardSkeleton } from '@/features/marketplace/skeletons';
import { cn } from '@/lib/utils';
import { t } from '@/shared/i18n';
import type { Anchor } from '@ws/lib/areas';
import type { ListingWithSeller } from '@ws/lib/data/types';
import { SectionMessage } from './HomeSection';
import { ScrollHintSkeleton } from './skeletons';
import type { FeedState } from './useHomeData';

type CardOptions = Pick<Parameters<typeof ListingCard>[0], 'emphasis' | 'showDistance' | 'anchor'>;

const CAROUSEL_BASIS = {
  four: 'basis-1/2 md:basis-1/3 lg:basis-1/4',
  five: 'basis-1/2 md:basis-1/4 lg:basis-1/5',
  six: 'basis-1/2 md:basis-1/5 lg:basis-1/6',
} as const;

const GRID_COLUMNS = 'grid grid-cols-2 gap-x-stack-grid gap-y-stack-lg md:grid-cols-3 lg:grid-cols-4';
const PHONE_PAIRS = 'grid grid-cols-2 gap-x-stack-grid gap-y-stack-lg md:hidden';

export function FeedBody({ feed, loading, empty, children }: { feed: FeedState; loading: ReactNode; empty: ReactNode; children: (listings: ListingWithSeller[]) => ReactNode }) {
  if (feed.status === 'pending') {
    return (
      <div role="status" aria-label={t('Loading listings')}>
        {loading}
      </div>
    );
  }
  if (feed.status === 'error') {
    return (
      <SectionMessage
        icon={<CircleXIcon />}
        title={t('We couldn’t load this section')}
        action={<Button type="button" variant="secondary" onClick={feed.retry}>{t('Try again')}</Button>}
      >
        {t('Check your connection and try again. The rest of the page still works.')}
      </SectionMessage>
    );
  }
  if (feed.listings.length === 0) return <>{empty}</>;
  return <>{children(feed.listings)}</>;
}

export function CarouselSkeleton({ per = 'five', extraLine = false }: { per?: keyof typeof CAROUSEL_BASIS; extraLine?: boolean }) {
  const count = per === 'four' ? 4 : per === 'five' ? 5 : 6;
  return (
    <div className="flex flex-col gap-stack-md">
      <div className="-ms-stack-grid flex overflow-hidden">
        {Array.from({ length: count }, (_, i) => (
          <div key={i} className={cn('min-w-0 shrink-0 grow-0 ps-stack-grid', CAROUSEL_BASIS[per])}>
            <ListingCardSkeleton extraLine={extraLine} />
          </div>
        ))}
      </div>
      <ScrollHintSkeleton />
    </div>
  );
}

export function ListingCarousel({ listings, per = 'five', ...card }: { listings: readonly ListingWithSeller[]; per?: keyof typeof CAROUSEL_BASIS } & CardOptions) {
  return (
    <CarouselContent>
      {listings.map((listing) => (
        <CarouselItem key={listing.id} className={CAROUSEL_BASIS[per]}>
          <ListingCard listing={listing} {...card} />
        </CarouselItem>
      ))}
    </CarouselContent>
  );
}

export function GridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className={GRID_COLUMNS}>
      {Array.from({ length: count }, (_, i) => <ListingCardSkeleton key={i} />)}
    </div>
  );
}

export function ListingGrid({ listings, pageSize, ...card }: { listings: readonly ListingWithSeller[]; pageSize: number } & CardOptions) {
  const [shown, setShown] = useState(pageSize);
  const visible = listings.slice(0, shown);
  const remaining = listings.length - visible.length;
  return (
    <div className="flex flex-col gap-stack-md">
      <ul className={GRID_COLUMNS}>
        {visible.map((listing) => (
          <li key={listing.id} className="min-w-0">
            <ListingCard listing={listing} {...card} />
          </li>
        ))}
      </ul>
      {remaining > 0 && (
        <Button type="button" variant="secondary" className="self-center" onClick={() => setShown((n) => n + pageSize)}>
          {t('Show more')}
          <span className="sr-only">, {t('{count} more listings', { count: remaining })}</span>
        </Button>
      )}
    </div>
  );
}

export function TrendingSkeleton() {
  return (
    <>
      <div className={PHONE_PAIRS}>
        {Array.from({ length: 6 }, (_, i) => <ListingCardSkeleton key={i} />)}
      </div>
      <div className="grid gap-stack-lg max-md:hidden lg:grid-cols-12">
        <div className="lg:col-span-4"><ListingCardSkeleton /></div>
        <div className="grid gap-stack-md sm:grid-cols-2 lg:col-span-8">
          {Array.from({ length: 6 }, (_, i) => <ListingCardSkeleton key={i} layout="row" />)}
        </div>
      </div>
    </>
  );
}

export function TrendingBoard({ listings, anchor }: { listings: readonly ListingWithSeller[]; anchor: Anchor }) {
  const [lead, ...rest] = listings;
  const pairs = listings.slice(0, listings.length > 1 ? listings.length - (listings.length % 2) : 1);
  return (
    <>
      <ol className={PHONE_PAIRS}>
        {pairs.map((listing, i) => (
          <li key={listing.id} className="min-w-0">
            <ListingCard listing={listing} anchor={anchor} rank={i + 1} />
          </li>
        ))}
      </ol>
      <div className="grid gap-stack-lg max-md:hidden lg:grid-cols-12">
        <div className="lg:col-span-4">
          <ListingCard listing={lead} anchor={anchor} rank={1} />
        </div>
        <ol start={2} className="grid content-start gap-stack-md sm:grid-cols-2 lg:col-span-8">
          {rest.map((listing, i) => (
            <li key={listing.id} className="min-w-0">
              <ListingCard listing={listing} anchor={anchor} layout="row" rank={i + 2} />
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}

export function ServiceSkeleton() {
  return (
    <div className="flex flex-col gap-stack-md">
      <div className="-ms-stack-grid flex overflow-hidden">
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="min-w-0 shrink-0 grow-0 basis-1/2 ps-stack-grid lg:basis-1/3">
            <div className="md:hidden">
              <ListingCardSkeleton />
            </div>
            <div className="flex h-full flex-col gap-stack-sm rounded-card bg-surface-default p-card-sm max-md:hidden">
              <ListingCardSkeleton layout="row" />
            </div>
          </div>
        ))}
      </div>
      <ScrollHintSkeleton />
    </div>
  );
}

export function ServiceList({ listings, anchor }: { listings: readonly ListingWithSeller[]; anchor: Anchor }) {
  return (
    <CarouselContent>
      {listings.map((listing) => (
        <CarouselItem key={listing.id} className="basis-1/2 lg:basis-1/3">
          <div className="md:hidden">
            <ListingCard listing={listing} anchor={anchor} />
          </div>
          <div className="relative flex h-full min-w-0 flex-col gap-stack-sm rounded-card bg-surface-default p-card-sm transition-colors duration-standard hover:bg-surface-hover motion-reduce:transition-none max-md:hidden">
            <ListingCard listing={listing} anchor={anchor} layout="row" showDescription />
            <span aria-hidden className="mt-auto flex items-center gap-icon-gap self-end type-label text-fg">
              {t('View details')}
              <ArrowRightIcon className="size-glyph-sm rtl:-scale-x-100" />
            </span>
          </div>
        </CarouselItem>
      ))}
    </CarouselContent>
  );
}
