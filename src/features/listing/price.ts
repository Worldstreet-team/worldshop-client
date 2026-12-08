import { rules } from '@ws/config/marketplace-rules';
import type { ListingRevision, ListingWithSeller } from '@ws/lib/data/types';
import { formatPrice } from '@ws/lib/money';
import { t } from '@/shared/i18n';

export function priceText(listing: ListingWithSeller) {
  if (listing.price_kind === 'on_request') return t('Contact for price');
  return [
    formatPrice(listing.price_minor),
    listing.price_kind === 'range' && listing.max_price_minor !== undefined ? `– ${formatPrice(listing.max_price_minor)}` : '',
    listing.price_period ? t(`per ${listing.price_period}`) : '',
  ].filter(Boolean).join(' ');
}

/** The price a buyer reads first, and the quieter words after it: "₦720,000" then "to ₦890,000 per month". */
export function priceParts(listing: ListingWithSeller) {
  if (listing.price_kind === 'on_request') return { lead: t('Contact for price'), note: '' };
  const range = listing.price_kind === 'range' && listing.max_price_minor !== undefined ? t('to {price}', { price: formatPrice(listing.max_price_minor) }) : '';
  return {
    lead: formatPrice(listing.price_minor),
    note: [range, listing.price_period ? t(`per ${listing.price_period}`) : ''].filter(Boolean).join(' '),
  };
}

const DAY = 86_400_000;

/** Step points [time, price] from the window start to now. */
export function priceSeries(price_minor: number, created_at: string, revisions: readonly ListingRevision[] | undefined, now: number) {
  const changes = (revisions ?? []).flatMap((r) => r.change === "price" ? [{ at: Date.parse(r.at), from: r.from_minor as number, to: r.to_minor as number }] : []).sort((a, b) => a.at - b.at);
  const start = Math.max(Date.parse(created_at), now - rules.priceHistory.days * DAY);
  const inWindow = changes.filter((c) => c.at >= start && c.at <= now);
  if (!inWindow.length) return null;
  const before = changes.filter((c) => c.at < start).at(-1);
  const first = before ? before.to : inWindow[0].from;
  return [[start, first], ...inWindow.map((c) => [c.at, c.to]), [now, price_minor]] as [number, number][];
}
