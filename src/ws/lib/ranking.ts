import { rules } from "@ws/config/marketplace-rules";
import type { Listing } from "@ws/lib/data/types";

const DAY = 86_400_000;

export function weightedRating(rating: { average: number; count: number } | undefined) {
  if (!rating || rating.count <= 0) return 0;
  const { ratingPriorWeight: weight, ratingPriorMean: mean } = rules.home;
  return (rating.average * rating.count + mean * weight) / (rating.count + weight);
}

export function popularityScore(listing: Pick<Listing, "views" | "enquiries" | "watchers" | "created_at">, now: number) {
  const engagement = (listing.views ?? 0) + (listing.watchers ?? 0) * 4 + (listing.enquiries ?? 0) * 8;
  const liveDays = Math.max(1, (now - Date.parse(listing.created_at)) / DAY);
  return engagement / liveDays;
}
