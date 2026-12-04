import { useState } from 'react';
import { Comment, Eye, Heart, InfoCircle, Refresh, Shield, Truck } from 'reicon-react';
import { Link } from 'react-router-dom';
import { Alert } from '@/components/app/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { NumberField } from '@/components/ui/number-field';
import { Rating } from '@/components/ui/rating';
import { rules } from '@ws/config/marketplace-rules';
import { requireAuth } from '@ws/features/auth/session';
import { conditionLabel } from '@ws/features/listing-card/atoms/Chips';
import { applySave } from '@ws/features/listing-card/atoms/SaveButton';
import { useIsSaved } from '@ws/features/saved/store';
import type { Anchor } from '@ws/lib/areas';
import type { Availability } from '@ws/lib/availability';
import { ESCROW, escrowLine } from '@ws/lib/copy/escrow';
import { UNAVAILABLE } from '@ws/lib/copy/listing';
import type { ListingWithSeller } from '@ws/lib/data/types';
import { deliveryEstimate, summariseDelivery } from '@ws/lib/delivery';
import { cardFacts } from '@ws/lib/facts';
import { formatCount, formatDayRange, plural } from '@ws/lib/format';
import { discountPercent, formatCurrency, kobo } from '@ws/lib/money';
import { priceSeries, priceText } from './price';
import { PriceHistory } from './PriceHistory';
import { SellerLine } from './Seller';

type Props = {
  listing: ListingWithSeller;
  anchor: Anchor;
  state: Exclude<Availability, 'gone'>;
  /** "Total to Lekki ₦X", the same figure the sticky bar shows. */
  total?: string;
  now: number;
  similarHref: string;
  messageHref: string;
  moreFromSeller: boolean;
};

export function BuyColumn({ listing, anchor, state, total, now, similarHref, messageHref, moreFromSeller }: Props) {
  const goods = listing.category.kind === 'goods';
  const onRequest = listing.price_kind === 'on_request';
  const percent = onRequest ? null : discountPercent(listing.price_minor, listing.was_minor);
  const facts = [listing.category.kind !== 'property' && listing.condition ? conditionLabel(listing.condition) : null, ...cardFacts(listing)].filter(Boolean);

  return (
    <section aria-labelledby="listing-title" className="flex flex-col gap-stack-lg">
      <header className="flex flex-col gap-stack-xs">
        <h1 id="listing-title" className="type-heading-2 text-balance">{listing.title}</h1>
        {facts.length > 0 && <p className="type-body-sm text-fg-muted">{facts.join(' · ')}</p>}
        {listing.rating && (
          <p className="flex items-center gap-stack-xs type-body-sm">
            <Rating rating={listing.rating.average} showValue size="sm" />
            <a href="#reviews" className="hover:underline">{plural(listing.rating.count, 'rating')}</a>
          </p>
        )}
      </header>

      <div className="flex flex-col gap-1">
        {(state === 'sold' || state === 'ended') && <p className="type-label-sm text-fg-muted">{state === 'sold' ? 'Sold for' : 'Last price'}</p>}
        <p className="type-heading-1 tabular-nums">{priceText(listing)}</p>
        {percent !== null && listing.was_minor !== undefined && (
          <p className="flex flex-wrap items-center gap-stack-xs type-body-sm text-fg-muted">
            <span>Was <s className="tabular-nums">{formatCurrency(listing.was_minor)}</s></span>
            <Badge variant="success">Save {formatCurrency(kobo(listing.was_minor - listing.price_minor))} ({percent}% off)</Badge>
          </p>
        )}
        {listing.offers_enabled && !onRequest && <p className="type-body-sm text-fg-muted">or Best offer</p>}
        {rules.flags.priceHistory && priceSeries(listing.price_minor, listing.created_at, listing.revisions, now) && (
          <PriceHistory price_minor={listing.price_minor} created_at={listing.created_at} revisions={listing.revisions} now={now} />
        )}
      </div>

      {state === 'available' ? (
        <>
          <ul className="flex flex-col gap-stack-xs type-body-sm">
            {goods && <DeliveryFact listing={listing} anchor={anchor} total={total} />}
            {goods && <Fact icon={<Refresh />}>{listing.return_days ? `${listing.return_days}-day returns.` : ESCROW.noReturns}</Fact>}
            <Fact icon={goods ? <Shield /> : <InfoCircle />}>
              {goods ? ESCROW.strip : escrowLine(listing.category)}{' '}
              {goods && <Link to={ESCROW.learnMoreHref} className="text-brand-text hover:underline">How escrow works</Link>}
            </Fact>
          </ul>
          <Actions listing={listing} />
          <Demand listing={listing} />
        </>
      ) : (
        <Unavailable listing={listing} state={state} similarHref={similarHref} messageHref={messageHref} />
      )}

      <div className="flex flex-col gap-stack-xs">
        <SellerLine seller={listing.seller} />
        <p className="flex flex-wrap gap-x-stack-md type-body-sm">
          {moreFromSeller && <a href="#rail-seller-items" className="text-brand-text hover:underline">Seller&apos;s other items</a>}
          {/* While it's buyable or reserved there's a button for this above. */}
          {state !== 'available' && state !== 'reserved' && <Link to={messageHref} className="text-brand-text hover:underline">Message seller</Link>}
        </p>
      </div>
    </section>
  );
}

function Fact({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-icon-gap">
      <span aria-hidden className="mt-0.5 shrink-0 text-fg-muted [&_svg]:size-icon-sm">{icon}</span>
      <span>{children}</span>
    </li>
  );
}

function DeliveryFact({ listing, anchor, total }: { listing: ListingWithSeller; anchor: Anchor; total?: string }) {
  const summary = summariseDelivery(listing.delivery, anchor.city === listing.location.city);
  const eta = 'option' in summary && summary.option ? ` in ${formatDayRange(deliveryEstimate(summary.option))}` : '';
  const text =
    summary.kind === 'free' ? `Free delivery${eta}`
      : summary.kind === 'paid' ? `${formatCurrency(summary.fee_minor, { signed: true })} delivery${eta}`
        : summary.kind === 'station' ? (summary.fee_minor === 0 ? 'Free pickup station' : `${formatCurrency(summary.fee_minor, { signed: true })} pickup station`)
          : summary.kind === 'pickup' ? 'Pickup only'
            : summary.kind === 'arranged' ? 'Delivery arranged with the seller'
              : `Doesn't deliver to ${anchor.city}`;
  return (
    <Fact icon={<Truck />}>
      {text}
      {total && <span className="block text-fg-muted">{total}</span>}
      {'pickup' in summary && summary.pickup && <span className="block text-fg-muted">Free local pickup</span>}
    </Fact>
  );
}

/** No cart: an offer or a message opens the chat with the seller. */
function Actions({ listing }: { listing: ListingWithSeller }) {
  const [qty, setQty] = useState(1);
  const saved = useIsSaved(listing.id);
  const goods = listing.category.kind === 'goods';
  const offerHref = `/offers?listing=${listing.id}${qty > 1 ? `&qty=${qty}` : ''}`;
  const offer = (variant: 'default' | 'secondary') => (
    <Button asChild size="lg" variant={variant}>
      <Link to={offerHref}>Make offer</Link>
    </Button>
  );

  return (
    <div id="buybox-actions" className="flex flex-col gap-stack-sm">
      {goods && listing.qty > 1 && (
        <div className="flex flex-wrap items-center gap-stack-sm">
          <label htmlFor="listing-qty" className="type-label">Quantity</label>
          <NumberField id="listing-qty" size="lg" min={1} max={listing.qty} value={qty} onValueChange={setQty} decrementLabel="One fewer" incrementLabel="One more" />
          <span className="type-body-sm text-fg-muted">
            {formatCount(listing.qty)} available{listing.sold_count ? ` · ${formatCount(listing.sold_count)} sold` : ''}
          </span>
        </div>
      )}
      {goods ? (
        offer('default')
      ) : (
        <>
          <Button asChild size="lg">
            <Link to={`/inbox?listing=${listing.id}`}><Comment />Contact seller</Link>
          </Button>
          {listing.category.kind === 'property' && (
            <Button asChild size="lg" variant="secondary">
              <Link to={`/inbox?listing=${listing.id}&about=viewing`}>Book a viewing</Link>
            </Button>
          )}
          {listing.offers_enabled && offer('secondary')}
        </>
      )}
      <Button
        type="button"
        size="lg"
        variant="secondary"
        onClick={() => {
          const wanted = !saved; // decided now, so a resumed save after sign-in can't flip it back
          requireAuth('save listings', () => applySave(listing.id, wanted, listing.price_minor));
        }}
      >
        <Heart weight={saved ? 'Filled' : 'Outline'} />
        {saved ? 'Watching' : 'Add to watchlist'}
      </Button>
      {goods && (
        <Button asChild size="lg" variant="ghost">
          <Link to={`/inbox?listing=${listing.id}`}><Comment />Message seller</Link>
        </Button>
      )}
    </div>
  );
}

/** Real counts only: watchers show past the threshold and when the seller allows it. */
function Demand({ listing }: { listing: ListingWithSeller }) {
  const parts: string[] = [];
  if (listing.seller.show_watchers && (listing.watchers ?? 0) > rules.demand.watchersThreshold) parts.push(`${plural(listing.watchers!, 'person', 'people')} watching`);
  if ((listing.sold_count ?? 0) > 0) parts.push(plural(listing.sold_count!, 'sold', 'sold'));
  if (!parts.length) return null;
  return (
    <p className="flex items-center gap-icon-gap type-body-sm">
      <Eye aria-hidden className="size-icon-sm shrink-0 text-fg-muted" />
      <span><strong>People want this.</strong> {parts.join(' · ').replace(/^./, (c) => c.toUpperCase())}.</span>
    </p>
  );
}

/** In place of the buying actions once a listing sold, ended, ran out or is reserved. The page stays, so shared links work. */
function Unavailable({ listing, state, similarHref, messageHref }: { listing: ListingWithSeller; state: Exclude<Availability, 'available' | 'gone'>; similarHref: string; messageHref: string }) {
  const saved = useIsSaved(listing.id);
  const copy = UNAVAILABLE[state];
  const canSave = state === 'paused' || state === 'reserved';
  return (
    <div id="buybox-actions" className="flex flex-col gap-stack-sm">
      <Alert tone="info">
        <strong className="block">{copy.title}</strong>
        {copy.body}
      </Alert>
      {state === 'reserved' ? (
        <Button asChild size="lg" variant="secondary"><Link to={messageHref}>Message seller</Link></Button>
      ) : (
        <Button asChild size="lg" variant="secondary"><a href={similarHref}>See similar items</a></Button>
      )}
      <Button asChild variant="ghost"><Link to={`/seller/${listing.seller.handle}`}>Visit shop</Link></Button>
      {canSave && (
        <Button type="button" variant="ghost" onClick={() => requireAuth('save listings', () => applySave(listing.id, !saved, listing.price_minor))}>
          <Heart weight={saved ? 'Filled' : 'Outline'} />
          {saved ? 'Watching' : 'Add to watchlist'}
        </Button>
      )}
    </div>
  );
}
