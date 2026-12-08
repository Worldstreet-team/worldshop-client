import { CommentIcon } from '@worldstreet/icons';
import { VerifiedBadge } from '@/components/app/verified-badge';
import { Link } from 'react-router-dom';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { DetailedRatings } from '@/features/marketplace/DetailedRatings';
import { SellerBadges } from '@/features/marketplace/SellerBadges';
import { replyTime } from '@/features/marketplace/replyTime';
import { rules } from '@ws/config/marketplace-rules';
import { feedbackTone } from '@/features/marketplace/feedbackTone';
import type { ReviewDimensions, SellerProfile } from '@ws/lib/data/types';
import { formatCount } from '@ws/lib/format';
import { locale, t } from '@/shared/i18n';

const joined = new Intl.DateTimeFormat(locale, { month: 'short', year: 'numeric', timeZone: rules.time.zone });
const percent = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });

const feedbackText = ({ feedback }: SellerProfile) => (feedback.count > 0 ? `${t('{percent}% positive', { percent: percent.format(feedback.positive_percent) })} (${formatCount(feedback.count)})` : null);

/** The seller in one line, under the buying actions. */
export function SellerLine({ seller }: { seller: SellerProfile }) {
  return (
    <p className="flex flex-wrap items-center gap-x-stack-sm gap-y-1 type-body-sm text-fg-muted">
      <Link to={`/seller/${seller.handle}`} className="inline-flex items-center gap-1 type-label text-fg hover:underline">
        {seller.shop_name}
        {seller.verified && <VerifiedBadge size="md" />}
      </Link>
      <SellerBadges seller={seller} />
      {feedbackText(seller) && <span className={feedbackTone(seller.feedback.positive_percent)}>{feedbackText(seller)}</span>}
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
  const facts = [
    `${seller.area.area}, ${seller.area.city}`,
    t('Joined {date}', { date: joined.format(new Date(seller.joined_at)) }),
    seller.reply_hours !== undefined ? t('Usually replies {time}', { time: replyTime(seller.reply_hours) }) : null,
    feedbackText(seller),
  ].filter(Boolean);

  return (
    <section aria-labelledby="seller-title" className="flex flex-col gap-stack-md">
      <div className="flex flex-wrap items-center gap-stack-md">
        <Avatar size="lg">
          {seller.logo && <AvatarImage src={seller.logo} alt="" />}
          <AvatarFallback>{seller.shop_name.slice(0, 2).toUpperCase()}</AvatarFallback>
        </Avatar>
        <div className="flex min-w-0 flex-1 basis-48 flex-col gap-1">
          <h2 id="seller-title" className="flex items-center gap-1 type-heading-4">
            {t('Sold by')} <Link to={`/seller/${seller.handle}`} className="hover:underline">{seller.shop_name}</Link>
            {seller.verified && <VerifiedBadge size="md" />}
          </h2>
          <p className="type-body-sm text-fg-muted">{facts.join(' · ')}</p>
          <div className="flex"><SellerBadges seller={seller} /></div>
        </div>
        <div className="flex gap-stack-sm max-sm:w-full">
          <Button asChild variant="secondary" className="max-sm:flex-1"><Link to={messageHref}><CommentIcon />{t('Message')}</Link></Button>
          <Button asChild variant="ghost" className="max-sm:flex-1"><Link to={`/seller/${seller.handle}`}>{t('Visit shop')}</Link></Button>
        </div>
      </div>
      {dimensions && <DetailedRatings dimensions={dimensions} count={ratingCount} />}
    </section>
  );
}
