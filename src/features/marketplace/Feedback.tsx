import { useState } from 'react';
import { Reviews } from '@/components/patterns/reviews-01/reviews';
import { Chip } from '@/components/ui/chip';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import type { Review, ReviewTopic } from '@ws/lib/data/types';
import { formatCount } from '@ws/lib/format';
import { timeBucket, topicCounts } from '@ws/lib/reviews';
import { locale, t } from '@/shared/i18n';

type Scope = 'item' | 'seller';

type Props = {
  itemReviews: readonly Review[];
  sellerReviews: readonly Review[];
  shopName: string;
  /** Titles of the seller's listings, so reviews on the seller tab say what was bought. */
  titles: Readonly<Record<string, string>>;
  now: number;
};

/** Reviews of this item and of all the seller's items. The two are never mixed. */
export function Feedback({ itemReviews, sellerReviews, shopName, titles, now }: Props) {
  const [scope, setScope] = useState<Scope>(itemReviews.length || !sellerReviews.length ? 'item' : 'seller');
  const reviews = scope === 'item' ? itemReviews : sellerReviews;

  return (
    <section id="reviews" aria-labelledby="reviews-title" className="flex flex-col gap-stack-md">
      <h2 id="reviews-title" className="type-heading-3">{t('Ratings and reviews')}</h2>
      <ToggleGroup type="single" value={scope} onValueChange={(v) => v && setScope(v as Scope)} aria-label={t('Reviews to show')} className="justify-start">
        <ToggleGroupItem value="item">{t('This item')} ({formatCount(itemReviews.length)})</ToggleGroupItem>
        <ToggleGroupItem value="seller">
          {t('All items')}<span className="sr-only"> {t('From {name}', { name: shopName })}</span> ({formatCount(sellerReviews.length)})
        </ToggleGroupItem>
      </ToggleGroup>
      {reviews.length ? (
        // A new key per tab resets the filters and "Show more".
        <ReviewList key={scope} reviews={reviews} scope={scope} shopName={shopName} titles={titles} now={now} />
      ) : (
        <p className="type-body-sm text-fg-muted">
          {scope === 'item' ? t('No reviews of this item yet.') : t('No reviews for {name} yet.', { name: shopName })} {t('Only buyers who completed an order can review.')}
        </p>
      )}
    </section>
  );
}

export function ReviewList({ reviews, scope, shopName, titles, now }: { reviews: readonly Review[]; scope: Scope; shopName: string; titles: Props['titles']; now: number }) {
  const [topic, setTopic] = useState<ReviewTopic | null>(null);
  const filtered = topic ? reviews.filter((r) => r.topics.includes(topic)) : reviews;
  return (
    <Reviews
      title={scope === 'item' ? t('Reviews of this item') : t('Reviews of all items')}
      titleHidden
      locale={locale}
      verifiedFilter={false}
      votes={false}
      filters={topicCounts(reviews).map((t) => (
        <Chip key={t.topic} selected={topic === t.topic} onClick={() => setTopic(topic === t.topic ? null : t.topic)}>
          {t.label} ({formatCount(t.count)})
        </Chip>
      ))}
      reviews={filtered.map((r) => ({
        id: r.id,
        author: r.buyer,
        rating: r.rating,
        date: r.created_at,
        dateText: timeBucket(r.created_at, now),
        body: r.text,
        verified: true,
        variant: scope === 'seller' && titles[r.listing_id] ? t('Bought: {title}', { title: titles[r.listing_id] }) : undefined,
        reply: r.reply ? { by: shopName, text: r.reply.text } : undefined,
      }))}
    />
  );
}
