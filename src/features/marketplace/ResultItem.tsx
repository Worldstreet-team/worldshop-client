import { useEffect, useRef } from 'react';
import { DropdownMenu } from 'radix-ui';
import { EyeOffIcon, HeartIcon, MoreHorizontalIcon, ScaleIcon, UserXIcon } from '@worldstreet/icons';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/toast';
import { rules } from '@ws/config/marketplace-rules';
import { toggleCompare, useCompare } from '@ws/features/compare/store';
import { hiddenThisVisit, hideListing, hideSeller, unhide, useHidden } from '@ws/features/hidden/store';
import type { Anchor } from '@ws/lib/areas';
import type { ListingWithSeller } from '@ws/lib/data/types';
import { ListingTile } from './ListingTile';
import { t } from '@/shared/i18n';

/* A listing on a results page: the tile, who sells it, and "Not interested / Hide /
   Compare". Something hidden just now leaves a note with Undo in its place. */

const ITEM = 'flex min-h-control-md cursor-pointer items-center rounded-control px-stack-sm type-body-sm text-fg data-[highlighted]:bg-surface-strong';

function CardMenu({ listing, saved, onToggleSave }: { listing: ListingWithSeller; saved: boolean; onToggleSave: () => void }) {
  const compared = useCompare();
  const inCompare = compared.includes(listing.id);
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <Button type="button" variant="secondary" size="icon-sm" aria-label={t('More actions for {title}', { title: listing.title })} className="absolute top-2 end-2 z-1 rounded-pill bg-canvas text-fg hover:bg-surface-hover pointer-coarse:size-8 pointer-coarse:after:absolute pointer-coarse:after:-inset-2">
          <MoreHorizontalIcon />
        </Button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align="end" sideOffset={4} className="z-popover min-w-48 rounded-panel bg-popover p-stack-xs text-fg shadow-overlay">
          <DropdownMenu.Item className={ITEM} onSelect={onToggleSave}>
            <HeartIcon data-filled={saved} className="me-stack-sm size-icon-sm" />
            {saved ? t('Saved') : t('Save')}
          </DropdownMenu.Item>
          <DropdownMenu.Item className={ITEM} onSelect={() => hideListing(listing.id)}><EyeOffIcon className="me-stack-sm size-icon-sm" />{t('Not interested')}</DropdownMenu.Item>
          <DropdownMenu.Item className={ITEM} onSelect={() => hideSeller(listing.seller.id, listing.id)}><UserXIcon className="me-stack-sm size-icon-sm" />{t('Hide {name}', { name: listing.seller.shop_name })}</DropdownMenu.Item>
          {rules.flags.compare && (
            <DropdownMenu.Item
              className={ITEM}
              onSelect={() => {
                if (toggleCompare(listing.id) === 'full') toast(t('You can compare up to {max} items. Remove one first.', { max: rules.compare.max }));
              }}
            >
              <ScaleIcon data-filled={inCompare} className="me-stack-sm size-icon-sm" />
              {inCompare ? t('Remove from compare') : t('Add to compare')}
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
      <Button ref={undo} type="button" variant="secondary" size="sm" onClick={onUndo}>{t('Undo')}</Button>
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
        {kind === 'listing' ? t('Hidden. You won’t see this listing again.') : t('Hidden. You won’t see listings from {name}.', { name: listing.seller.shop_name })}
      </HiddenNote>
    );
  }
  return (
    <ListingTile
      listing={listing}
      anchor={anchor}
      layout={layout}
      menu={({ saved, toggle }) => <CardMenu listing={listing} saved={saved} onToggleSave={toggle} />}
    />
  );
}
