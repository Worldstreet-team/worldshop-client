import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb';
import { ListingRail } from '@/features/home/ListingRail';
import { RecordView } from '@ws/features/recent/RecordView';
import type { Anchor } from '@ws/lib/areas';
import type { Availability } from '@ws/lib/availability';
import type { ListingWithSeller, Review, ReviewDimensions } from '@ws/lib/data/types';
import { BuyColumn } from './BuyColumn';
import { ListingSections } from './Details';
import { ReportDialog, ShareDialog, type ShareData } from './Dialogs';
import { Feedback } from '@/features/marketplace/Feedback';
import { Photos } from './Photos';
import { priceText } from './price';
import { AboutSeller } from './Seller';
import { StickyBar } from './StickyBar';
import { requireAuth } from '@ws/features/auth/session';
import { applySave } from '@ws/features/saved/apply';
import { useIsSaved } from '@ws/features/saved/store';
import { t } from '@/shared/i18n';

type Props = {
  listing: ListingWithSeller;
  state: Exclude<Availability, 'gone'>;
  anchor: Anchor;
  total?: string;
  now: number;
  path: string;
  share: ShareData;
  similar: readonly ListingWithSeller[];
  fromSeller: readonly ListingWithSeller[];
  itemReviews: readonly Review[];
  sellerReviews: readonly Review[];
  dimensions: ReviewDimensions | null;
  titles: Readonly<Record<string, string>>;
};

export function ListingScreen({ listing, state, anchor, total, now, path, share, similar, fromSeller, itemReviews, sellerReviews, dimensions, titles }: Props) {
  const [dialog, setDialog] = useState<'share' | 'report' | null>(null);
  const catHref = `/search?cat=${listing.category.id}`;
  const messageHref = `/inbox?seller=${listing.seller.handle}&listing=${listing.id}`;
  const similarHref = similar.length ? '#rail-similar' : catHref;
  const goods = listing.category.kind === 'goods';
  const saved = useIsSaved(listing.id);
  const save =
    state === 'sold' || state === 'ended'
      ? undefined
      : {
          saved,
          toggle: () => {
            const wanted = !saved; // decided now, so a resumed save after sign-in can't flip it back
            requireAuth(t('save listings'), () => applySave(listing.id, wanted, listing.price_minor));
          },
        };

  // The phone's own share sheet where there is one.
  const openShare = () => (typeof navigator.share === 'function' ? void navigator.share(share).catch(() => {}) : setDialog('share'));
  // Reports need an account: anonymous claims can't be deduplicated.
  const openReport = () => requireAuth(t('report a listing'), () => setDialog('report'));

  return (
    <article className="flex flex-col gap-section">
      <RecordView id={listing.id} />
      <div className="flex flex-col gap-stack-md">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem><BreadcrumbLink asChild><Link to="/">{t('Home')}</Link></BreadcrumbLink></BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem><BreadcrumbLink asChild><Link to={catHref}>{listing.category.name}</Link></BreadcrumbLink></BreadcrumbItem>
            <BreadcrumbSeparator className="max-md:hidden" />
            <BreadcrumbItem className="max-md:hidden"><BreadcrumbPage>{listing.title}</BreadcrumbPage></BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        {/* Etsy's shape: photos, seller and reviews on the left; buying and everything about the sale on the right. */}
        <div className="grid items-start gap-x-stack-lg gap-y-stack-xl lg:grid-cols-12 lg:grid-rows-[auto_1fr]">
          <div className="min-w-0 lg:col-span-7 lg:row-start-1">
            <Photos title={listing.title} media={listing.media} onShare={openShare} onReport={openReport} save={save} />
          </div>

          <div className="flex min-w-0 flex-col gap-stack-xl lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1 lg:ps-stack-lg">
            <BuyColumn
              listing={listing}
              state={state}
              now={now}
              similarHref={similarHref}
              messageHref={messageHref}
              moreFromSeller={fromSeller.length > 0}
            />
            <ListingSections listing={listing} anchor={anchor} total={total} now={now} returnTo={path} />
          </div>

          <div className="flex min-w-0 flex-col divide-y divide-line border-t border-line lg:col-span-7 lg:row-start-2 *:py-stack-xl">
            <AboutSeller seller={listing.seller} messageHref={messageHref} dimensions={dimensions} ratingCount={sellerReviews.length} />
            <Feedback itemReviews={itemReviews} sellerReviews={sellerReviews} shopName={listing.seller.shop_name} titles={titles} now={now} />
          </div>
        </div>
      </div>

      {(similar.length > 0 || fromSeller.length > 0) && (
        <div className="flex flex-col gap-section border-t border-line pt-section">
          {similar.length > 0 && (
            <ListingRail id="similar" eyebrow={listing.category.name} title={t('Similar items')} seeAll={{ href: catHref, srLabel: `${listing.category.name} ${t('listings')}` }} listings={similar} anchor={anchor} />
          )}
          {fromSeller.length > 0 && (
            <ListingRail
              id="seller-items"
              eyebrow={listing.seller.shop_name}
              title={t('Seller’s other items')}
              seeAll={{ href: `/seller/${listing.seller.handle}`, label: t('Visit shop'), srLabel: listing.seller.shop_name }}
              listings={fromSeller}
              anchor={anchor}
            />
          )}
        </div>
      )}

      {dialog === 'share' && <ShareDialog share={share} onClose={() => setDialog(null)} />}
      {dialog === 'report' && <ReportDialog listingId={listing.id} title={listing.title} onClose={() => setDialog(null)} />}

      <StickyBar
        price={priceText(listing)}
        total={total}
        onShare={openShare}
        onReport={openReport}
        action={
          state === 'reserved'
            ? { label: t('Message seller'), href: messageHref }
            : state !== 'available'
              ? { label: t('See similar'), href: similarHref }
              : goods
                ? { label: t('Make offer'), href: `/offers?listing=${listing.id}` }
                : { label: t('Contact seller'), href: `/inbox?listing=${listing.id}` }
        }
      />
    </article>
  );
}
