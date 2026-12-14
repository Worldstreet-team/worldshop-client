import type { ReactNode } from 'react';
import { MapPinIcon, StarIcon } from '@worldstreet/icons';
import { Link } from 'react-router-dom';
import { VerifiedBadge } from '@/components/app/verified-badge';
import { Skeleton } from '@/components/app/skeleton';
import { ProductCard } from '@/components/patterns/product-card-01/product-card';
import { Badge } from '@/components/ui/badge';
import { priceParts } from '@/features/listing/price';
import { listingArt } from './listingArt';
import { cn } from '@/lib/utils';
import { nairaRate, t, tn } from '@/shared/i18n';
import { rules } from '@ws/config/marketplace-rules';
import { requireAuth } from '@ws/features/auth/session';
import { applySave } from '@ws/features/saved/apply';
import { useIsSaved } from '@ws/features/saved/store';
import { HOME_COUNTRY, type Anchor } from '@ws/lib/areas';
import { conditionLabel } from '@ws/lib/condition';
import { countryName } from '@ws/lib/country';
import { listingPath } from '@ws/lib/data/repo';
import type { ListingWithSeller } from '@ws/lib/data/types';
import { formatCount, formatDistance } from '@ws/lib/format';
import { haversineKm } from '@ws/lib/geo';
import { discountPercent, formatCurrency, formatPrice } from '@ws/lib/money';
import { CountryFlag } from './CountryFlag';

const DAY = 86_400_000;

type Emphasis = 'featured' | 'offer' | 'new';
type Layout = 'card' | 'row';

type Props = {
  listing: ListingWithSeller;
  anchor?: Anchor;
  layout?: Layout;
  emphasis?: Emphasis;
  rank?: number;
  showDistance?: boolean;
  showDescription?: boolean;
  className?: string;
};

function photoBadges(listing: ListingWithSeller, emphasis: Emphasis | undefined, rank: number | undefined) {
  const discount = listing.price_kind === 'on_request' ? null : discountPercent(listing.price_minor, listing.was_minor);
  const isNew = Date.now() - Date.parse(listing.created_at) <= rules.home.newWithinDays * DAY;
  const all: { key: Emphasis; node: ReactNode }[] = [
    { key: 'featured', node: listing.featured && <Badge>{t('Featured')}</Badge> },
    {
      key: 'offer',
      node: discount !== null && (
        <Badge className="bg-inverse-solid text-inverse-on-solid">
          <span className="sr-only">{t('Best offer')}: </span>
          {t('{percent}% off', { percent: discount })}
        </Badge>
      ),
    },
    { key: 'new', node: isNew && <Badge variant="secondary">{t('New')}</Badge> },
  ];
  const ordered = [...all.filter((b) => b.key === emphasis), ...all.filter((b) => b.key !== emphasis)].filter((b) => b.node);
  const shown = ordered.slice(0, rank === undefined ? 2 : 1);
  if (rank === undefined && shown.length === 0) return undefined;
  return (
    <>
      {rank !== undefined && (
        <Badge className="bg-inverse-solid text-inverse-on-solid tabular-nums">
          <span className="sr-only">{t('Rank')} </span>#{rank}
        </Badge>
      )}
      {shown.map((b) => <span key={b.key} className="contents">{b.node}</span>)}
    </>
  );
}

function RatingLine({ rating }: { rating: ListingWithSeller['rating'] }) {
  if (!rating || rating.count <= 0) return <p className="type-caption text-fg-muted">{t('No reviews yet')}</p>;
  return (
    <p className="flex items-center gap-1 type-body-sm tabular-nums">
      <StarIcon aria-hidden data-filled className="size-glyph-sm shrink-0 text-brand-solid" />
      <span className="sr-only">{t('Rated')} </span>
      <span className="font-semibold text-fg">{rating.average.toFixed(1)}</span>
      <span className="sr-only"> {t('out of 5')}</span>
      <span className="text-fg-muted">({tn(rating.count, '{n} review', '{n} reviews', { n: formatCount(rating.count) })})</span>
    </p>
  );
}

export function ListingCard({ listing, anchor, layout = 'card', emphasis, rank, showDistance = false, showDescription = false, className }: Props) {
  const saved = useIsSaved(listing.id);
  const photo = listing.media[0];
  const art = listingArt(listing);
  const onRequest = listing.price_kind === 'on_request';
  const { lead, note } = priceParts(listing);
  const hasWas = !onRequest && listing.was_minor !== undefined && listing.was_minor > listing.price_minor;
  const condition = listing.listing_type === 'product' && listing.category.kind !== 'property' ? conditionLabel(listing.condition) : '';
  const abroad = listing.country !== HOME_COUNTRY;
  const place = [listing.location.area, listing.location.city !== listing.location.area ? listing.location.city : '', abroad ? countryName(listing.country) : '']
    .filter(Boolean)
    .join(', ');
  const km = showDistance && anchor && listing.location.known !== false ? haversineKm(anchor, listing.location) : null;
  const toggleSave = (save: boolean) => requireAuth(t('save listings'), () => applySave(listing.id, save, listing.price_minor));

  return (
    <ProductCard
      layout={layout === 'row' ? 'compact-row' : 'medium'}
      title={listing.title}
      href={listingPath(listing)}
      image={{ src: photo?.url ?? art ?? '', alt: photo?.alt ?? '' }}
      images={layout === 'row' ? undefined : listing.media.slice(0, rules.card.photosMax).map((m) => ({ src: m.url, alt: m.alt }))}
      price={listing.price_minor / 100}
      originalPrice={hasWas ? listing.was_minor! / 100 : undefined}
      originalPriceText={hasWas ? formatPrice(listing.was_minor!) : undefined}
      priceText={lead}
      priceNote={note || undefined}
      photoBadge={photoBadges(listing, emphasis, rank)}
      eyebrow={
        (condition || (!onRequest && listing.offers_enabled)) && (
          <div className="flex flex-wrap items-center gap-1">
            {condition && <Badge variant="secondary">{condition}</Badge>}
            {!onRequest && listing.offers_enabled && <Badge variant="info">{t('Accepts offers')}</Badge>}
          </div>
        )
      }
      wishlisted={saved}
      wishlistLabel={t('Save {title}', { title: listing.title })}
      onWishlistChange={toggleSave}
      className={cn('transition-transform duration-standard motion-reduce:transition-none', className)}
    >
      <div className="flex flex-col gap-1">
        {nairaRate !== null && !onRequest && (
          <p className="type-caption text-fg-muted tabular-nums">{t('Listed at {price}', { price: formatCurrency(listing.price_minor, { kobo: 'never' }) })}</p>
        )}
        {showDescription && listing.description && <p className="line-clamp-2 type-body-sm text-fg-secondary">{listing.description}</p>}
        <RatingLine rating={listing.rating} />
        <p className="flex min-w-0 items-center gap-1 type-body-sm text-fg-secondary">
          <Link to={`/seller/${listing.seller.handle}`} className="relative z-1 truncate rounded-xs hover:text-fg hover:underline hover:underline-offset-4">
            {listing.seller.shop_name}
          </Link>
          {listing.seller.verified && <VerifiedBadge label={t('Verified seller')} />}
        </p>
        <p className="flex min-w-0 items-center gap-1 type-caption text-fg-muted">
          {abroad ? <CountryFlag code={listing.country} /> : <MapPinIcon aria-hidden className="size-glyph-sm shrink-0" />}
          <span className="truncate">{place}</span>
          {km !== null && <span className="shrink-0 whitespace-nowrap">· {formatDistance(km)}</span>}
        </p>
      </div>
    </ProductCard>
  );
}

export function ListingCardSkeleton({ layout = 'card' }: { layout?: Layout }) {
  if (layout === 'row') {
    return (
      <div className="flex gap-card-sm">
        <Skeleton className="aspect-square w-32 shrink-0 rounded-panel" />
        <div className="flex flex-1 flex-col gap-stack-sm">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-5 w-1/3" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-stack-sm">
      <Skeleton className="aspect-square h-auto w-full rounded-panel" />
      <Skeleton className="h-4 w-4/5" />
      <Skeleton className="h-5 w-2/5" />
      <Skeleton className="h-3 w-3/5" />
    </div>
  );
}
