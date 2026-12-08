import type { ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { priceParts } from '@/features/listing/price';
import { ProductCard } from '@/components/patterns/product-card-01/product-card';
import { rules } from '@ws/config/marketplace-rules';
import { requireAuth } from '@ws/features/auth/session';
import { applySave } from '@ws/features/saved/apply';
import { conditionLabel } from '@ws/lib/condition';
import { socialSignals } from '@ws/lib/signals';
import { useIsSaved } from '@ws/features/saved/store';
import type { Anchor } from '@ws/lib/areas';
import { listingPath } from '@ws/lib/data/repo';
import type { ListingWithSeller } from '@ws/lib/data/types';
import { deliveryEstimate, deliveryFee, summariseDelivery } from '@ws/lib/delivery';
import { cardFacts } from '@ws/lib/facts';
import { formatDayRange } from '@ws/lib/format';
import { haversineKm } from '@ws/lib/geo';
import { formatPrice } from '@ws/lib/money';
import { buyerTotal } from '@ws/lib/pricing';
import { t } from '@/shared/i18n';

/* One listing: the design system's product card, filled with what a buyer compares
   (condition and key facts, rating, price, delivery and total, distance, demand).
   Each line says nothing rather than something it can't back up. */

function delivery(listing: ListingWithSeller, anchor: Anchor) {
  if (listing.category.kind === 'property' || listing.delivery.length === 0) return null;
  const summary = summariseDelivery(listing.delivery, anchor.city === listing.location.city);
  const fee = deliveryFee(summary);
  const eta = 'option' in summary && summary.option ? ` ${t('in {time}', { time: formatDayRange(deliveryEstimate(summary.option)) })}` : '';
  const line =
    summary.kind === 'free' ? `${t('Free delivery')}${eta}`
      : summary.kind === 'paid' ? `${t('{fee} delivery', { fee: formatPrice(summary.fee_minor, { signed: true }) })}${eta}`
        : summary.kind === 'station' ? (summary.fee_minor === 0 ? t('Free pickup station') : t('{fee} pickup station', { fee: formatPrice(summary.fee_minor, { signed: true }) }))
          : summary.kind === 'pickup' ? t('Pickup only')
            : summary.kind === 'arranged' ? t('Delivery arranged with the seller')
              : t('Doesn’t deliver to {city}', { city: anchor.city });
  // A total equal to the price says nothing new, so free delivery shows none.
  const total = fee !== null && fee > 0
    ? `${summary.kind === 'station' ? t('Total with pickup') : t('Total to {place}', { place: anchor.label })} ${formatPrice(buyerTotal({ item_minor: listing.price_minor, delivery_minor: fee }))}`
    : null;
  return { line, total };
}

type Props = {
  listing: ListingWithSeller;
  anchor: Anchor;
  layout?: 'medium' | 'wide-row';
  /** Under the details: the seller and the card's menu on result pages. */
  footer?: ReactNode;
  /** Replaces the heart on the photo: a menu that holds Save and the other actions. */
  menu?: (save: { saved: boolean; toggle: () => void }) => ReactNode;
};

export function ListingTile({ listing, anchor, layout = 'medium', footer, menu }: Props) {
  const saved = useIsSaved(listing.id);
  const photo = listing.media[0];
  const km = haversineKm(anchor, listing.location);
  const ship = delivery(listing, anchor);
  const signals = socialSignals(listing, { showWatchers: listing.seller.show_watchers });
  const onRequest = listing.price_kind === 'on_request';
  const condition = listing.category.kind !== 'property' && listing.condition ? conditionLabel(listing.condition) : null;
  const facts = cardFacts(listing);
  const bestOffer = !onRequest && listing.offers_enabled;
  const { lead, note } = priceParts(listing);
  const wasText = !onRequest && listing.was_minor !== undefined && listing.was_minor > listing.price_minor ? formatPrice(listing.was_minor) : undefined;

  return (
    <ProductCard
      layout={layout}
      title={listing.title}
      href={listingPath(listing)}
      image={{ src: photo?.url ?? '', alt: photo?.alt ?? '' }}
      images={listing.media.slice(0, rules.card.photosMax).map((m) => ({ src: m.url, alt: m.alt }))}
      price={listing.price_minor / 100}
      originalPrice={wasText ? listing.was_minor! / 100 : undefined}
      priceText={lead}
      priceNote={note || undefined}
      photoAction={menu?.({ saved, toggle: () => requireAuth(t('save listings'), () => applySave(listing.id, !saved, listing.price_minor)) })}
      eyebrow={
        (condition || bestOffer) && (
          <div className="flex flex-wrap items-center gap-x-stack-xs gap-y-1">
            {condition && <Badge variant="secondary">{condition}</Badge>}
            {bestOffer && <Badge variant="info">{t('Best offer')}</Badge>}
          </div>
        )
      }
      photoBadge={listing.seller.top_rated ? <Badge variant="default">{t('Top rated')}</Badge> : undefined}
      originalPriceText={wasText}
      rating={listing.rating?.count ? listing.rating.average : undefined}
      reviewCount={listing.rating?.count}
      wishlisted={saved}
      wishlistLabel={t('Save {title}', { title: listing.title })}
      onWishlistChange={(save) => requireAuth(t('save listings'), () => applySave(listing.id, save, listing.price_minor))}
    >
      {/* Six levels, each quieter than the one above: title and price (in the card), then
          chips for the terms, plain words for delivery and demand, the seller as an
          underlined link, and where the item is. */}
      <div className="flex flex-col gap-stack-xs">
        {facts.length > 0 && <p className="type-body-sm text-fg-secondary">{facts.join(' · ')}</p>}
        {(ship || signals.length > 0) && (
          <div className="flex flex-col gap-1 type-body-sm text-fg-secondary">
            {ship && <p>{ship.line}</p>}
            {ship?.total && <p>{ship.total}</p>}
            {signals.length > 0 && <p>{signals.map((s) => s.text).join(' · ')}</p>}
          </div>
        )}
        {footer}
        <p className="type-caption text-fg-muted">
          {km > 50 ? `${listing.location.area}, ${listing.location.city}` : listing.location.area}
        </p>
      </div>
    </ProductCard>
  );
}
