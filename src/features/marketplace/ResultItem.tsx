import { useEffect, useRef } from 'react';
import { DropdownMenu } from 'radix-ui';
import { MoreHorizontalIcon, BadgeCheckIcon } from '@worldstreet/icons';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/toast';
import { rules } from '@ws/config/marketplace-rules';
import { toggleCompare, useCompare } from '@ws/features/compare/store';
import { hiddenThisVisit, hideListing, hideSeller, unhide, useHidden } from '@ws/features/hidden/store';
import type { Anchor } from '@ws/lib/areas';
import type { ListingWithSeller } from '@ws/lib/data/types';
import { formatCount } from '@ws/lib/format';
import { ListingTile } from './ListingTile';

/* A listing on a results page: the tile, who sells it, and "Not interested / Hide /
   Compare". Something hidden just now leaves a note with Undo in its place. */

const ITEM = 'flex min-h-control-md cursor-pointer items-center rounded-control px-stack-sm type-body-sm text-fg data-[highlighted]:bg-surface-strong';
const percent = new Intl.NumberFormat('en-NG', { maximumFractionDigits: 1 });

function SellerLine({ listing }: { listing: ListingWithSeller }) {
  const { seller } = listing;
  const { positive_percent, count } = seller.feedback;
  return (
    <p className="flex flex-wrap items-center gap-x-stack-xs gap-y-1">
      <span className="flex items-center gap-1 text-fg-secondary">
        {seller.shop_name}
        {seller.verified && <BadgeCheckIcon label="Verified ID" className="size-glyph-sm" />}
      </span>
      {seller.top_rated && <Badge variant="secondary">Top rated</Badge>}
      {!seller.top_rated && count < rules.trust.newSellerFeedbackCount && <Badge variant="secondary">New seller</Badge>}
      {count > 0 && (
        <span>
          <span className="sr-only">Seller feedback: </span>
          {percent.format(positive_percent)}% positive ({formatCount(count)})
        </span>
      )}
    </p>
  );
}

function CardMenu({ listing }: { listing: ListingWithSeller }) {
  const compared = useCompare();
  const inCompare = compared.includes(listing.id);
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <Button type="button" variant="ghost" size="icon-sm" aria-label={`More actions for ${listing.title}`} className="relative z-1 shrink-0">
          <MoreHorizontalIcon />
        </Button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align="end" sideOffset={4} className="z-popover min-w-48 rounded-panel bg-popover p-stack-xs text-fg shadow-overlay">
          <DropdownMenu.Item className={ITEM} onSelect={() => hideListing(listing.id)}>Not interested</DropdownMenu.Item>
          <DropdownMenu.Item className={ITEM} onSelect={() => hideSeller(listing.seller.id, listing.id)}>Hide {listing.seller.shop_name}</DropdownMenu.Item>
          {rules.flags.compare && (
            <DropdownMenu.Item
              className={ITEM}
              onSelect={() => {
                if (toggleCompare(listing.id) === 'full') toast(`You can compare up to ${rules.compare.max} items. Remove one first.`);
              }}
            >
              {inCompare ? 'Remove from compare' : 'Add to compare'}
            </DropdownMenu.Item>
          )}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

function HiddenNote({ children, onUndo }: { children: string; onUndo: () => void }) {
  const undo = useRef<HTMLButtonElement>(null);
  // keyboard users are not dropped when the card goes
  useEffect(() => undo.current?.focus(), []);
  return (
    <div role="status" className="flex h-full flex-col items-start gap-stack-sm rounded-card bg-surface-default p-card-sm">
      <p className="type-body-sm">{children}</p>
      <Button ref={undo} type="button" variant="secondary" size="sm" onClick={onUndo}>Undo</Button>
    </div>
  );
}

export function ResultItem({ listing, anchor, layout }: { listing: ListingWithSeller; anchor: Anchor; layout: 'medium' | 'wide-row' }) {
  const hidden = useHidden();
  const kind = hidden.listings.includes(listing.id) ? 'listing' : hidden.sellers.includes(listing.seller.id) ? 'seller' : null;
  if (kind) {
    const recent = hiddenThisVisit();
    // hidden on an earlier visit: it simply is not there
    if (recent?.kind !== kind || recent.from !== listing.id) return null;
    return (
      <HiddenNote onUndo={() => unhide(kind, kind === 'listing' ? listing.id : listing.seller.id)}>
        {kind === 'listing' ? "Hidden. You won't see this listing again." : `Hidden. You won't see listings from ${listing.seller.shop_name}.`}
      </HiddenNote>
    );
  }
  return (
    <ListingTile
      listing={listing}
      anchor={anchor}
      layout={layout}
      footer={
        <div className="flex items-center justify-between gap-stack-xs">
          <SellerLine listing={listing} />
          <CardMenu listing={listing} />
        </div>
      }
    />
  );
}
