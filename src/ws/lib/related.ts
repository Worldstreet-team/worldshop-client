import { rules } from "@ws/config/marketplace-rules";
import type { Anchor } from "@ws/lib/areas";
import type { ListingWithSeller } from "@ws/lib/data/types";
import { haversineKm } from "@ws/lib/geo";

type Hidden = { listings: ReadonlySet<string>; sellers: ReadonlySet<string> };
type Input = { listing: ListingWithSeller; all: readonly ListingWithSeller[]; anchor: Anchor; hidden: Hidden };

const visible = (l: ListingWithSeller, { listing, hidden }: Input) => l.id !== listing.id && !hidden.listings.has(l.id) && !hidden.sellers.has(l.seller_id);

export function similarListings(input: Input, limit = rules.listing.relatedRailMax): ListingWithSeller[] {
  const { listing, all, anchor } = input;
  const score = (l: ListingWithSeller) => Math.abs(Math.log(l.price_minor / listing.price_minor)) + haversineKm(anchor, l.location) / 100;
  const picks = all
    .filter((l) => visible(l, input) && l.category_id === listing.category_id && l.seller_id !== listing.seller_id)
    .sort((a, b) => score(a) - score(b))
    .slice(0, limit);
  return picks.length >= rules.home.minRailItems ? picks : [];
}

export function sellerOtherListings(input: Input, limit = rules.listing.relatedRailMax): ListingWithSeller[] {
  return input.all
    .filter((l) => visible(l, input) && l.seller_id === input.listing.seller_id)
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, limit);
}
