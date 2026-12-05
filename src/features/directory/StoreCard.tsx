import { BadgeCheckIcon } from '@worldstreet/icons';
import { Badge } from '@/components/ui/badge';
import type { PublicStore } from '@/features/stores/api';
import { isVerifiedTier, replyTime, sinceLabel, VERIFICATION_LABEL } from '@/features/stores/model';
import { formatLocation } from '@/shared/utils/locations';
import { PlaceCard } from './PlaceCard';

export function StoreCard({ store }: { store: PublicStore }) {
  const since = sinceLabel(store.createdAt);
  const reply =
    store.avgResponseMins != null ? `Replies in ${replyTime(store.avgResponseMins)}`
      : store.responseRate != null ? `${Math.round(store.responseRate * 100)}% reply rate`
        : null;
  return (
    <PlaceCard
      to={`/seller/${store.slug}`}
      name={store.name}
      logo={store.logo}
      banner={store.banner}
      badge={isVerifiedTier(store.verificationTier) && (
        <Badge variant="secondary"><BadgeCheckIcon aria-hidden />{VERIFICATION_LABEL[store.verificationTier]}</Badge>
      )}
      lines={[
        [formatLocation([store.city, store.state], store.country), store.mall && `Part of ${store.mall.name}`].filter(Boolean).join(' · '),
        [
          store.reviewCount > 0 && `★ ${store.avgRating.toFixed(1)} (${store.reviewCount.toLocaleString('en-NG')})`,
          `${store.listingCount.toLocaleString('en-NG')} ${store.listingCount === 1 ? 'listing' : 'listings'}`,
          reply,
        ].filter(Boolean).join(' · '),
        since && `Since ${since}`,
      ]}
      description={store.description}
    />
  );
}
