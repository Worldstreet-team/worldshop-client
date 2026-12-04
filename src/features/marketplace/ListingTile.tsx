import type { ReactNode } from 'react';
import { ProductCard } from '@/components/patterns/product-card-01/product-card';
import { rules } from '@ws/config/marketplace-rules';
import { requireAuth } from '@ws/features/auth/session';
import { applySave } from '@ws/features/listing-card/atoms/SaveButton';
import { conditionLabel } from '@ws/features/listing-card/atoms/Chips';
import { socialSignals } from '@ws/features/listing-card/atoms/MetaLines';
import { useIsSaved } from '@ws/features/saved/store';
import type { Anchor } from '@ws/lib/areas';
import { listingPath } from '@ws/lib/data/repo';
import type { ListingWithSeller } from '@ws/lib/data/types';
import { deliveryEstimate, deliveryFee, summariseDelivery } from '@ws/lib/delivery';
import { cardFacts } from '@ws/lib/facts';
import { formatDayRange, formatDistance, timeAgo } from '@ws/lib/format';
import { haversineKm } from '@ws/lib/geo';
import { formatCurrency } from '@ws/lib/money';
import { buyerTotal } from '@ws/lib/pricing';

/* One listing: the design system's product card, filled with what a buyer compares
   (condition and key facts, rating, price, delivery and total, distance, demand).
   Each line says nothing rather than something it can't back up. */

function delivery(listing: ListingWithSeller, anchor: Anchor) {
  if (listing.category.kind === 'property' || listing.delivery.length === 0) return null;
  const summary = summariseDelivery(listing.delivery, anchor.city === listing.location.city);
  const fee = deliveryFee(summary);
  const eta = 'option' in summary && summary.option ? ` in ${formatDayRange(deliveryEstimate(summary.option))}` : '';
  const line =
    summary.kind === 'free' ? `Free delivery${eta}`
      : summary.kind === 'paid' ? `${formatCurrency(summary.fee_minor, { signed: true })} delivery${eta}`
        : summary.kind === 'station' ? (summary.fee_minor === 0 ? 'Free pickup station' : `${formatCurrency(summary.fee_minor, { signed: true })} pickup station`)
          : summary.kind === 'pickup' ? 'Pickup only'
            : summary.kind === 'arranged' ? 'Delivery arranged with the seller'
              : `Doesn't deliver to ${anchor.city}`;
  // A total equal to the price says nothing new, so free delivery shows none.
  const total = fee !== null && fee > 0
    ? `${summary.kind === 'station' ? 'Total with pickup' : `Total to ${anchor.label}`} ${formatCurrency(buyerTotal({ item_minor: listing.price_minor, delivery_minor: fee }))}`
    : null;
  return { line, total };
}

type Props = {
  listing: ListingWithSeller;
  anchor: Anchor;
  layout?: 'medium' | 'wide-row';
  /** Under the details: the seller and the card's menu on result pages. */
  footer?: ReactNode;
};

export function ListingTile({ listing, anchor, layout = 'medium', footer }: Props) {
  const saved = useIsSaved(listing.id);
  const photo = listing.media[0];
  const km = haversineKm(anchor, listing.location);
  const posted = timeAgo(listing.created_at);
  const ship = delivery(listing, anchor);
  const signals = socialSignals(listing, { showWatchers: listing.seller.show_watchers });
  const facts = [
    listing.category.kind !== 'property' && listing.condition ? conditionLabel(listing.condition) : null,
    ...cardFacts(listing),
  ].filter(Boolean);
  const onRequest = listing.price_kind === 'on_request';
  const priceText = onRequest
    ? 'Contact for price'
    : [
        formatCurrency(listing.price_minor),
        listing.price_kind === 'range' && listing.max_price_minor !== undefined ? `– ${formatCurrency(listing.max_price_minor)}` : '',
        listing.price_period ? `per ${listing.price_period}` : '',
      ].filter(Boolean).join(' ');
  const wasText = !onRequest && listing.was_minor !== undefined && listing.was_minor > listing.price_minor ? formatCurrency(listing.was_minor) : undefined;

  return (
    <ProductCard
      layout={layout}
      title={listing.title}
      href={listingPath(listing)}
      image={{ src: photo?.url ?? '', alt: photo?.alt ?? '' }}
      images={listing.media.slice(0, rules.card.photosMax).map((m) => ({ src: m.url, alt: m.alt }))}
      price={listing.price_minor / 100}
      originalPrice={wasText ? listing.was_minor! / 100 : undefined}
      priceText={priceText}
      originalPriceText={wasText}
      condition={facts.join(' · ') || undefined}
      rating={listing.rating?.count ? listing.rating.average : undefined}
      reviewCount={listing.rating?.count}
      wishlisted={saved}
      wishlistLabel={`Save ${listing.title}`}
      onWishlistChange={(save) => requireAuth('save listings', () => applySave(listing.id, save, listing.price_minor))}
    >
      <div className="flex flex-col gap-1 type-caption text-fg-muted">
        {!onRequest && listing.offers_enabled && <p>or Best offer</p>}
        {ship && <p>{ship.line}</p>}
        {ship?.total && <p className="text-fg">{ship.total}</p>}
        <p>
          {km > 50 ? `${listing.location.area}, ${listing.location.city}` : listing.location.area}
          {' · '}{formatDistance(km)} away{' · '}
          <time dateTime={listing.created_at}>
            <span aria-hidden>{posted.short}</span>
            <span className="sr-only">Listed {posted.long}</span>
          </time>
        </p>
        {signals.length > 0 && <p className="text-fg">{signals.map((s) => s.text).join(' · ')}</p>}
        {footer}
      </div>
    </ProductCard>
  );
}
