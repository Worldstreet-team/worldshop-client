import { useState } from 'react';
import { CommentIcon, BadgeCheckIcon } from '@worldstreet/icons';
import { Link } from 'react-router-dom';
import { Skeleton } from '@/components/app/skeleton';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DetailedRatings } from '@/features/marketplace/DetailedRatings';
import { ReviewList } from '@/features/marketplace/Feedback';
import { ResultItem } from '@/features/marketplace/ResultItem';
import { replyTime } from '@/features/marketplace/replyTime';
import { SellerBadges } from '@/features/marketplace/SellerBadges';
import { useSpaLinks } from '@/features/shell/useSpaLinks';
import { FollowButton } from '@/features/stores/components/FollowButton';
import { StoreContacts } from '@/features/stores/components/StoreContacts';
import { rules } from '@ws/config/marketplace-rules';
import type { Anchor } from '@ws/lib/areas';
import { ESCROW } from '@ws/lib/copy/escrow';
import type { ListingWithSeller, Review, ReviewDimensions, SellerProfile } from '@ws/lib/data/types';
import { formatCount, plural } from '@ws/lib/format';

const joined = new Intl.DateTimeFormat('en-NG', { month: 'short', year: 'numeric', timeZone: rules.time.zone });
const percent = new Intl.NumberFormat('en-NG', { maximumFractionDigits: 1 });

export type StoreTab = 'items' | 'reviews' | 'about';

type Props = {
  seller: SellerProfile;
  initial: StoreTab;
  items: readonly ListingWithSeller[];
  anchor: Anchor;
  reviews: readonly Review[];
  titles: Readonly<Record<string, string>>;
  dimensions: ReviewDimensions | null;
  now: number;
};

export function StoreScreen({ seller, initial, items, anchor, reviews, titles, dimensions, now }: Props) {
  const [tab, setTab] = useState<StoreTab>(initial);
  const onLinkClick = useSpaLinks();
  const { positive_percent, count } = seller.feedback;
  // The tab is kept in the URL so a shared or reloaded link opens the same one.
  const choose = (next: string) => {
    setTab(next as StoreTab);
    const url = new URL(window.location.href);
    if (next === 'items') url.searchParams.delete('tab');
    else url.searchParams.set('tab', next);
    window.history.replaceState(window.history.state, '', url);
  };

  return (
    <div className="flex flex-col gap-stack-xl">
      <header className="flex flex-wrap items-center gap-stack-md">
        <Avatar size="xl">
          {seller.logo && <AvatarImage src={seller.logo} alt="" />}
          <AvatarFallback>{seller.shop_name.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase()}</AvatarFallback>
        </Avatar>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h1 className="flex items-center gap-stack-xs type-heading-2">
            {seller.shop_name}
            {seller.verified && <BadgeCheckIcon label="Verified ID" className="size-icon-md shrink-0 text-brand-text" />}
          </h1>
          <div className="flex"><SellerBadges seller={seller} /></div>
          <p className="type-body-sm text-fg-muted">
            {[
              count > 0 ? `${percent.format(positive_percent)}% positive (${formatCount(count)})` : null,
              `${plural(items.length, 'item')} for sale`,
              `Joined ${joined.format(new Date(seller.joined_at))}`,
              `${seller.area.area}, ${seller.area.city}`,
            ].filter(Boolean).join(' · ')}
          </p>
        </div>
        <div className="flex gap-stack-sm max-sm:w-full">
          <FollowButton storeId={seller.id} storeName={seller.shop_name} className="max-sm:flex-1" />
          <Button asChild variant="secondary" className="max-sm:flex-1">
            <Link to={`/inbox?seller=${seller.handle}`}><CommentIcon />Message seller</Link>
          </Button>
        </div>
      </header>

      <Tabs value={tab} onValueChange={choose}>
        <TabsList variant="line" aria-label="Shop sections">
          <TabsTrigger value="items">Items ({formatCount(items.length)})</TabsTrigger>
          <TabsTrigger value="reviews">Reviews ({formatCount(reviews.length)})</TabsTrigger>
          <TabsTrigger value="about">About</TabsTrigger>
        </TabsList>

        <TabsContent value="items">
          {items.length ? (
            <ul onClick={onLinkClick} aria-label={`Items from ${seller.shop_name}`} className="grid grid-cols-2 items-start gap-stack-grid md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {items.map((listing) => (
                <li key={listing.id}>
                  <ResultItem listing={listing} anchor={anchor} layout="medium" />
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-section text-center type-body text-fg-muted">{seller.shop_name} has nothing for sale right now. Check back later.</p>
          )}
        </TabsContent>

        <TabsContent value="reviews">
          {reviews.length ? (
            <ReviewList reviews={reviews} scope="seller" shopName={seller.shop_name} titles={titles} now={now} />
          ) : (
            <p className="py-section text-center type-body text-fg-muted">No reviews for {seller.shop_name} yet. Only buyers who completed an order can review.</p>
          )}
        </TabsContent>

        <TabsContent value="about" className="flex max-w-3xl flex-col gap-stack-xl">
          <dl className="flex flex-col gap-stack-xs">
            {[
              ['Located in', `${seller.area.area}, ${seller.area.city}`],
              ...(seller.reply_hours !== undefined ? [['Usually replies', replyTime(seller.reply_hours)]] : []),
              ['Identity', seller.verified ? 'Verified ID' : 'Not verified yet'],
            ].map(([term, value]) => (
              <div key={term} className="grid grid-cols-3 gap-stack-sm">
                <dt className="text-fg-muted">{term}</dt>
                <dd className="col-span-2">{value}</dd>
              </div>
            ))}
          </dl>
          <StoreContacts storeName={seller.shop_name} phone={seller.phone} whatsapp={seller.whatsapp} website={seller.website} />
          {dimensions && <DetailedRatings dimensions={dimensions} count={reviews.length} />}
          <p className="text-fg-muted">{ESCROW.strip}</p>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export function StoreLoading() {
  return (
    <div role="status" aria-label="Loading shop" className="flex flex-col gap-stack-lg">
      <Skeleton className="h-16 w-80 max-w-full" />
      <Skeleton className="h-8 w-64" />
      <div className="grid grid-cols-2 gap-stack-grid md:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="aspect-square h-auto" />)}
      </div>
    </div>
  );
}
