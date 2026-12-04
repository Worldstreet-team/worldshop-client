import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb';
import { ListingRail } from '@/features/home/ListingRail';
import { RecordView } from '@ws/features/recent/RecordView';
import type { Anchor } from '@ws/lib/areas';
import type { Availability } from '@ws/lib/availability';
import type { ListingWithSeller, Review, ReviewDimensions } from '@ws/lib/data/types';
import { BuyColumn } from './BuyColumn';
import { About, Protection, SafetyTips, Terms } from './Details';
import { ReportDialog, ShareDialog, type ShareData } from './Dialogs';
import { Feedback } from '@/features/marketplace/Feedback';
import { Photos } from './Photos';
import { priceText } from './price';
import { AboutSeller } from './Seller';
import { StickyBar } from './StickyBar';
import { requireAuth } from '@ws/features/auth/session';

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

  // The phone's own share sheet where there is one.
  const openShare = () => (typeof navigator.share === 'function' ? void navigator.share(share).catch(() => {}) : setDialog('share'));
  // Reports need an account: anonymous claims can't be deduplicated.
  const openReport = () => requireAuth('report a listing', () => setDialog('report'));

  return (
    <article className="flex flex-col gap-section">
      <RecordView id={listing.id} />
      <div className="flex flex-col gap-stack-md">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem><BreadcrumbLink asChild><Link to="/">Home</Link></BreadcrumbLink></BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem><BreadcrumbLink asChild><Link to={catHref}>{listing.category.name}</Link></BreadcrumbLink></BreadcrumbItem>
            <BreadcrumbSeparator className="max-md:hidden" />
            <BreadcrumbItem className="max-md:hidden"><BreadcrumbPage>{listing.title}</BreadcrumbPage></BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <div className="grid items-start gap-stack-xl lg:grid-cols-2">
          <Photos title={listing.title} media={listing.media} onShare={openShare} />
          <BuyColumn
            listing={listing}
            anchor={anchor}
            state={state}
            total={total}
            now={now}
            similarHref={similarHref}
            messageHref={messageHref}
            moreFromSeller={fromSeller.length > 0}
          />
        </div>
      </div>

      <div className="grid items-start gap-section lg:grid-cols-2 lg:gap-stack-xl">
        <div className="flex min-w-0 flex-col gap-section">
          <About listing={listing} now={now} />
          <SafetyTips listing={listing} />
        </div>
        <div className="flex min-w-0 flex-col gap-section">
          <Terms listing={listing} anchor={anchor} total={total} now={now} returnTo={path} />
          <Protection listing={listing} onReport={openReport} />
          <AboutSeller seller={listing.seller} messageHref={messageHref} dimensions={dimensions} ratingCount={sellerReviews.length} />
        </div>
      </div>

      <Feedback itemReviews={itemReviews} sellerReviews={sellerReviews} shopName={listing.seller.shop_name} titles={titles} now={now} />

      {similar.length > 0 && (
        <ListingRail id="similar" eyebrow={listing.category.name} title="Similar items" seeAll={{ href: catHref, srLabel: `${listing.category.name} listings` }} listings={similar} anchor={anchor} />
      )}
      {fromSeller.length > 0 && (
        <ListingRail
          id="seller-items"
          eyebrow={listing.seller.shop_name}
          title="Seller's other items"
          seeAll={{ href: `/seller/${listing.seller.handle}`, label: 'Visit shop', srLabel: `of ${listing.seller.shop_name}` }}
          listings={fromSeller}
          anchor={anchor}
        />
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
            ? { label: 'Message seller', href: messageHref }
            : state !== 'available'
              ? { label: 'See similar', href: similarHref }
              : goods
                ? { label: 'Make offer', href: `/offers?listing=${listing.id}` }
                : { label: 'Contact seller', href: `/inbox?listing=${listing.id}` }
        }
      />
    </article>
  );
}
