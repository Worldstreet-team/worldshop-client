import { Verify } from 'reicon-react';
import { Link, useNavigate } from 'react-router-dom';
import { SellerCard } from '@/components/patterns/seller-card-01/seller-card';
import { DetailedRatings } from '@/features/marketplace/DetailedRatings';
import { SellerBadges } from '@/features/marketplace/SellerBadges';
import { useSpaLinks } from '@/features/shell/useSpaLinks';
import { replyTime } from '@/features/marketplace/replyTime';
import { rules } from '@ws/config/marketplace-rules';
import type { ReviewDimensions, SellerProfile } from '@ws/lib/data/types';
import { formatCount } from '@ws/lib/format';

const joined = new Intl.DateTimeFormat('en-NG', { month: 'short', year: 'numeric', timeZone: rules.time.zone });
const percent = new Intl.NumberFormat('en-NG', { maximumFractionDigits: 1 });

const feedbackText = ({ feedback }: SellerProfile) => (feedback.count > 0 ? `${percent.format(feedback.positive_percent)}% positive (${formatCount(feedback.count)})` : null);

/** The seller in one line, under the buying actions. */
export function SellerLine({ seller }: { seller: SellerProfile }) {
  return (
    <p className="flex flex-wrap items-center gap-x-stack-sm gap-y-1 type-body-sm text-fg-muted">
      <Link to={`/seller/${seller.handle}`} className="inline-flex items-center gap-1 type-label text-fg hover:underline">
        {seller.shop_name}
        {seller.verified && <Verify weight="Filled" aria-label="Verified ID" className="size-icon-sm" />}
      </Link>
      <SellerBadges seller={seller} />
      {feedbackText(seller) && <span>{feedbackText(seller)}</span>}
    </p>
  );
}

type Props = {
  seller: SellerProfile;
  messageHref: string;
  /** Detailed ratings averaged over `ratingCount` of the seller's reviews; null with none. */
  dimensions: ReviewDimensions | null;
  ratingCount: number;
};

export function AboutSeller({ seller, messageHref, dimensions, ratingCount }: Props) {
  const navigate = useNavigate();
  const onLinkClick = useSpaLinks();
  const stats = [
    { label: 'Joined', value: joined.format(new Date(seller.joined_at)) },
    ...(seller.reply_hours !== undefined ? [{ label: 'Usually replies', value: replyTime(seller.reply_hours) }] : []),
    ...(seller.feedback.count > 0 ? [{ label: 'Positive feedback', value: `${percent.format(seller.feedback.positive_percent)}%` }] : []),
  ];

  return (
    <div onClick={onLinkClick}>
      <SellerCard
        name={seller.shop_name}
        href={`/seller/${seller.handle}`}
        avatar={seller.logo}
        verified={seller.verified}
        verifiedLabel="This seller has verified their ID with WorldStore"
        location={`${seller.area.area}, ${seller.area.city}`}
        stats={stats}
        badges={<div className="flex"><SellerBadges seller={seller} /></div>}
        onMessage={() => navigate(messageHref)}
      >
        {dimensions && <DetailedRatings dimensions={dimensions} count={ratingCount} />}
      </SellerCard>
    </div>
  );
}
