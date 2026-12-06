import { Link } from 'react-router-dom';
import { ShieldCheckIcon } from '@worldstreet/icons';
import { VerifiedBadge } from '@/components/app/verified-badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import type { DealListing } from '@ws/features/negotiation/data';
import type { Role } from '@ws/features/negotiation/model';
import { replyTime } from '@/features/marketplace/replyTime';
import { OfferForm } from './OfferForm';

type Props = {
  listing: DealListing;
  role: Role;
  mode: 'offers' | 'inbox';
  /** No conversation exists yet, so the first message starts one. */
  pending: boolean;
  closed: boolean;
  busy: boolean;
  onOffer: (amountMinor: number, note: string) => void;
};

/** The seller and the deal beside the thread. */
export function DealDetails({ listing, role, mode, pending, closed, busy, onOffer }: Props) {
  const { seller } = listing;
  const offerable = role === 'buyer' && !closed && listing.status === 'live' && listing.price_minor > 0;
  const physical = !['vehicles', 'property'].includes(listing.category_id);
  return (
    <div className="flex flex-col gap-stack-lg">
      <div className="flex flex-col items-center gap-stack-xs text-center">
        <Avatar size="xl"><AvatarFallback>{listing.shop_name.slice(0, 1).toUpperCase()}</AvatarFallback></Avatar>
        <h2 className="flex items-center gap-1 type-heading-4">
          {listing.shop_name}
          {seller?.verified && <VerifiedBadge label="Verified" size="md" />}
        </h2>
        {seller && seller.feedback.count > 0 && (
          <p className="type-body-sm text-fg-muted">{seller.feedback.positive_percent}% positive · {seller.feedback.count.toLocaleString('en-NG')} ratings</p>
        )}
        {seller?.reply_hours !== undefined && <p className="type-body-sm text-fg-muted">Usually replies {replyTime(seller.reply_hours)}</p>}
        {seller && <Button asChild variant="secondary" size="sm"><Link to={`/seller/${seller.handle}`}>Visit shop</Link></Button>}
      </div>
      {pending && <p className="type-body-sm text-fg-muted">Your first message starts the conversation. The seller is notified straight away.</p>}
      {mode === 'offers' && offerable && <OfferForm key={listing.id} price={listing.price_minor} busy={busy} onOffer={onOffer} />}
      {mode === 'inbox' && offerable && <Button asChild><Link to={`/offers?listing=${listing.id}`}>Make offer</Link></Button>}
      {physical && (
        <p className="flex gap-icon-gap type-caption text-fg-muted">
          <ShieldCheckIcon aria-hidden className="size-icon-sm shrink-0" />
          Meet somewhere public and see the item before you pay. Never send money to hold an item.
        </p>
      )}
    </div>
  );
}
