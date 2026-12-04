import { Badge } from '@/components/ui/badge';
import { rules } from '@ws/config/marketplace-rules';
import type { SellerProfile } from '@ws/lib/data/types';

export function SellerBadges({ seller }: { seller: SellerProfile }) {
  if (seller.top_rated) return <Badge variant="default">Top rated</Badge>;
  if (seller.feedback.count < rules.trust.newSellerFeedbackCount) return <Badge variant="secondary">New seller</Badge>;
  return null;
}
