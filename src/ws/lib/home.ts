import { rules } from "@ws/config/marketplace-rules";
import type { Category, ListingWithSeller, SellerProfile } from "@ws/lib/data/types";
import { haversineKm, type LatLng } from "@ws/lib/geo";
import { discountPercent } from "@ws/lib/money";
import { popularityScore, weightedRating } from "@ws/lib/ranking";

export type Hidden = { listings: ReadonlySet<string>; sellers: ReadonlySet<string> };

export const FEED_IDS = ["featured", "recent", "near", "trending", "offers", "topRated", "international", "services"] as const;

export type FeedId = (typeof FEED_IDS)[number];

export type FeedContext = {
  anchor: LatLng;
  country: string;
  hidden?: Hidden;
  now: number;
};

type Feed = (listings: readonly ListingWithSeller[], context: FeedContext) => ListingWithSeller[];

const DISTANCE_BAND_KM = 5;

const byId = (a: ListingWithSeller, b: ListingWithSeller) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
const newestFirst = (a: ListingWithSeller, b: ListingWithSeller) => Date.parse(b.created_at) - Date.parse(a.created_at) || byId(a, b);
const isProduct = (l: ListingWithSeller) => l.listing_type === "product";

export function availableListings(listings: readonly ListingWithSeller[], hidden?: Hidden) {
  return listings.filter((l) => l.status === "live" && l.qty > 0 && !hidden?.listings.has(l.id) && !hidden?.sellers.has(l.seller_id));
}

function ranked(listings: readonly ListingWithSeller[], score: (l: ListingWithSeller) => number) {
  const scores = new Map(listings.map((l) => [l.id, score(l)]));
  return [...listings].sort((a, b) => scores.get(b.id)! - scores.get(a.id)! || byId(a, b));
}

const FEEDS: Record<FeedId, Feed> = {
  featured: (listings) => listings.filter((l) => isProduct(l) && l.featured).sort(newestFirst),

  recent: (listings) => listings.filter(isProduct).sort(newestFirst),

  near: (listings, { anchor, country, now }) => {
    const local = listings.filter((l) => isProduct(l) && l.country === country && l.location.known !== false);
    const km = new Map(local.map((l) => [l.id, haversineKm(anchor, l.location)]));
    const band = (l: ListingWithSeller) => Math.floor(km.get(l.id)! / DISTANCE_BAND_KM);
    return local
      .filter((l) => km.get(l.id)! <= rules.home.nearRadiusKm)
      .sort((a, b) => band(a) - band(b) || popularityScore(b, now) - popularityScore(a, now) || byId(a, b));
  },

  trending: (listings, { now }) =>
    ranked(
      listings.filter((l) => isProduct(l) && popularityScore(l, now) > 0),
      (l) => popularityScore(l, now),
    ),

  offers: (listings) =>
    ranked(
      listings.filter((l) => isProduct(l) && discountPercent(l.price_minor, l.was_minor) !== null),
      (l) => discountPercent(l.price_minor, l.was_minor) ?? 0,
    ),

  topRated: (listings) =>
    ranked(
      listings.filter((l) => isProduct(l) && l.rating !== undefined && l.rating.count >= rules.home.topRatedMinReviews && l.rating.average >= rules.home.topRatedMinAverage),
      (l) => weightedRating(l.rating),
    ),

  international: (listings, { country }) => listings.filter((l) => isProduct(l) && l.country !== country).sort(newestFirst),

  services: (listings) => listings.filter((l) => l.listing_type === "service").sort(newestFirst),
};

export function homeFeed(id: FeedId, listings: readonly ListingWithSeller[], context: FeedContext) {
  return FEEDS[id](availableListings(listings, context.hidden), context);
}

type Arrangement = { visible: number; max: number };

export function arrangeFeeds(
  order: readonly FeedId[],
  pools: Partial<Record<FeedId, readonly ListingWithSeller[]>>,
  sizes: Record<FeedId, Arrangement>,
): Partial<Record<FeedId, ListingWithSeller[]>> {
  const { maxAppearances, minBeforeRepeats } = rules.home;
  const appearances = new Map<string, number>();
  const arranged: Partial<Record<FeedId, ListingWithSeller[]>> = {};
  for (const id of order) {
    const pool = pools[id];
    if (!pool) continue;
    const fresh = pool.filter((l) => (appearances.get(l.id) ?? 0) < maxAppearances);
    const chosen = (fresh.length >= Math.min(minBeforeRepeats, pool.length) ? fresh : [...pool]).slice(0, sizes[id].max);
    for (const l of chosen.slice(0, sizes[id].visible)) appearances.set(l.id, (appearances.get(l.id) ?? 0) + 1);
    arranged[id] = chosen;
  }
  return arranged;
}

export function recentlyViewed(listings: readonly ListingWithSeller[], ids: readonly string[], hidden?: Hidden) {
  const byListingId = new Map(availableListings(listings, hidden).map((l) => [l.id, l]));
  return ids.flatMap((id) => byListingId.get(id) ?? []).slice(0, rules.home.recentlyViewedMax);
}

export type FeaturedSeller = { seller: SellerProfile; listings: number };

export function featuredSellers(sellers: readonly SellerProfile[], listings: readonly ListingWithSeller[], hidden?: Hidden): FeaturedSeller[] {
  const live = new Map<string, number>();
  for (const l of availableListings(listings, hidden)) live.set(l.seller_id, (live.get(l.seller_id) ?? 0) + 1);
  return sellers
    .filter((s) => s.verified && (live.get(s.id) ?? 0) > 0 && !hidden?.sellers.has(s.id))
    .map((seller) => ({ seller, listings: live.get(seller.id)! }))
    .sort(
      (a, b) =>
        Number(b.seller.top_rated) - Number(a.seller.top_rated) ||
        weightedRating(b.seller.rating) - weightedRating(a.seller.rating) ||
        b.listings - a.listings ||
        a.seller.id.localeCompare(b.seller.id),
    )
    .slice(0, rules.home.featuredSellers);
}

export type CategoryTile = { category: Category; listings: number };

export function categoryTiles(categories: readonly Category[], listings: readonly ListingWithSeller[], hidden?: Hidden): CategoryTile[] {
  const counts = new Map<string, number>();
  for (const l of availableListings(listings, hidden)) counts.set(l.category_id, (counts.get(l.category_id) ?? 0) + 1);
  const tiles = categories.map((category) => ({ category, listings: counts.get(category.id) ?? 0 }));
  return [...tiles.filter((tile) => tile.listings > 0), ...tiles.filter((tile) => tile.listings === 0)];
}

export function internationalCountries(listings: readonly ListingWithSeller[]) {
  const counts = new Map<string, number>();
  for (const l of listings) counts.set(l.country, (counts.get(l.country) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([code]) => code);
}
