import { useState } from 'react';
import { CommentIcon, EyeIcon, InfoIcon, ShieldIcon } from '@worldstreet/icons';
import { Link } from 'react-router-dom';
import { Alert } from '@/components/app/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { NumberField } from '@/components/ui/number-field';
import { Rating } from '@/components/ui/rating';
import { rules } from '@ws/config/marketplace-rules';
import { conditionLabel } from '@ws/lib/condition';
import type { Availability } from '@ws/lib/availability';
import { ESCROW, escrowLine } from '@ws/lib/copy/escrow';
import { UNAVAILABLE } from '@ws/lib/copy/listing';
import type { ListingWithSeller } from '@ws/lib/data/types';
import { cardFacts } from '@ws/lib/facts';
import { formatCount, plural } from '@ws/lib/format';
import { discountPercent, formatCurrency, kobo } from '@ws/lib/money';
import { priceParts, priceSeries } from './price';
import { PriceHistory } from './PriceHistory';
import { SellerLine } from './Seller';

type Props = {
  listing: ListingWithSeller;
  state: Exclude<Availability, 'gone'>;
  now: number;
  similarHref: string;
  messageHref: string;
  moreFromSeller: boolean;
};

export function BuyColumn({ listing, state, now, similarHref, messageHref, moreFromSeller }: Props) {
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
        {state === 'available' && <Demand listing={listing} />}
        {(state === 'sold' || state === 'ended') && <p className="type-label-sm text-fg-muted">{state === 'sold' ? 'Sold for' : 'Last price'}</p>}
        <p className="flex flex-wrap items-baseline gap-x-stack-xs tabular-nums">
          <span className="type-heading-1">{priceParts(listing).lead}</span>
          {priceParts(listing).note && <span className="type-body text-fg-secondary">{priceParts(listing).note}</span>}
        </p>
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

      <div className="flex flex-col gap-stack-xs">
        <SellerLine seller={listing.seller} />
        <p className="flex flex-wrap gap-x-stack-md type-body-sm">
          {moreFromSeller && <a href="#rail-seller-items" className="text-brand-text hover:underline">Seller&apos;s other items</a>}
          {/* Reserved has a button for this below; so does anything that isn't goods. */}
          {state !== 'reserved' && !(state === 'available' && !goods) && <Link to={messageHref} className="text-brand-text hover:underline">Message seller</Link>}
        </p>
      </div>

      {state === 'available' ? (
        <>
          <Actions listing={listing} />
          <p className="flex items-start gap-icon-gap type-body-sm">
            {goods ? <ShieldIcon aria-hidden className="mt-0.5 size-icon-sm shrink-0 text-fg-muted" /> : <InfoIcon aria-hidden className="mt-0.5 size-icon-sm shrink-0 text-fg-muted" />}
            <span>
              {goods ? ESCROW.strip : escrowLine(listing.category)}{' '}
              {goods && <Link to={ESCROW.learnMoreHref} className="text-brand-text hover:underline">How escrow works</Link>}
            </span>
          </p>
        </>
      ) : (
        <Unavailable listing={listing} state={state} similarHref={similarHref} messageHref={messageHref} />
      )}
    </section>
  );
}

/** No cart: an offer or a message opens the chat with the seller. One main action; saving is on the photo. */
function Actions({ listing }: { listing: ListingWithSeller }) {
  const [qty, setQty] = useState(1);
  const goods = listing.category.kind === 'goods';
  const offerHref = `/offers?listing=${listing.id}${qty > 1 ? `&qty=${qty}` : ''}`;

  return (
    <div id="buybox-actions" className="flex flex-col gap-stack-md">
      {goods && listing.qty > 1 && (
        <div className="flex flex-wrap items-center gap-stack-sm">
          <label htmlFor="listing-qty" className="type-label">Quantity</label>
          <NumberField id="listing-qty" min={1} max={listing.qty} value={qty} onValueChange={setQty} decrementLabel="One fewer" incrementLabel="One more" />
          <span className="type-body-sm text-fg-muted">
            {formatCount(listing.qty)} available{listing.sold_count ? ` · ${formatCount(listing.sold_count)} sold` : ''}
          </span>
        </div>
      )}
      {goods ? (
        <Button asChild size="lg">
          <Link to={offerHref}>Make offer</Link>
        </Button>
      ) : (
        <>
          <Button asChild size="lg">
            <Link to={`/inbox?listing=${listing.id}`}><CommentIcon />Contact seller</Link>
          </Button>
          {/* the lesser ways in are links, so only one thing looks like the button */}
          {(listing.category.kind === 'property' || listing.offers_enabled) && (
            <div className="flex flex-wrap justify-center gap-stack-md">
              {listing.category.kind === 'property' && (
                <Button asChild variant="link" size="sm"><Link to={`/inbox?listing=${listing.id}&about=viewing`}>Book a viewing</Link></Button>
              )}
              {listing.offers_enabled && <Button asChild variant="link" size="sm"><Link to={offerHref}>Make offer</Link></Button>}
            </div>
          )}
        </>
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
      <EyeIcon aria-hidden className="size-icon-sm shrink-0 text-fg-muted" />
      <span><strong>People want this.</strong> {parts.join(' · ').replace(/^./, (c) => c.toUpperCase())}.</span>
    </p>
  );
}

/** In place of the buying actions once a listing sold, ended, ran out or is reserved. The page stays, so shared links work. */
function Unavailable({ listing, state, similarHref, messageHref }: { listing: ListingWithSeller; state: Exclude<Availability, 'available' | 'gone'>; similarHref: string; messageHref: string }) {
  const copy = UNAVAILABLE[state];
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
    </div>
  );
}
