import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StoreScreen, type StoreTab } from "@/features/seller/StoreScreen";
import { getAnchor } from "@ws/features/location/server";
import { repos, type ListingStatus } from "@ws/lib/data";
import { formatCount } from "@ws/lib/format";
import { first } from "@ws/lib/search/params";
import { dimensionAverages } from "@ws/lib/reviews";
import { requestTime } from "@ws/lib/site";

/* SCR-005 Seller shop (spec §13 SellerPublicProfile; flows B3 step 6): the header, then
   Items, Reviews and About. Items are the shop's live listings; reviews are every review
   of its items; About holds how it trades and the four detailed ratings. Seller pages
   are public, so they're indexable. */

const EVERY_STATUS: ListingStatus[] = ["draft", "in_review", "live", "rejected", "paused", "reserved", "sold", "ended", "removed"];
const TABS: readonly StoreTab[] = ["items", "reviews", "about"];

export async function generateMetadata({ params }: PageProps<"/seller/[handle]">): Promise<Metadata> {
  const seller = await repos.sellers.getByHandle((await params).handle);
  if (!seller) return { title: "Seller not found", robots: { index: false } };
  const { positive_percent, count } = seller.feedback;
  const description = [count > 0 ? `${positive_percent}% positive feedback (${formatCount(count)})` : null, `${seller.area.area}, ${seller.area.city}`]
    .filter(Boolean)
    .join(" · ");
  return { title: seller.shop_name, description, alternates: { canonical: `/seller/${seller.handle}` } };
}

export default async function SellerPage({ params, searchParams }: PageProps<"/seller/[handle]">) {
  const seller = await repos.sellers.getByHandle((await params).handle);
  if (!seller) notFound();
  const tabParam = first((await searchParams).tab);
  const initial = TABS.includes(tabParam as StoreTab) ? (tabParam as StoreTab) : "items";

  const [{ anchor }, items, everything, reviews] = await Promise.all([
    getAnchor(),
    repos.listings.list({ seller_id: seller.id }),
    repos.listings.list({ seller_id: seller.id, status: EVERY_STATUS }),
    repos.reviews.forSeller(seller.id),
  ]);
  const listed = [...items].sort((a, b) => b.created_at.localeCompare(a.created_at));
  const titles = Object.fromEntries(everything.map((l) => [l.id, l.title]));
  const dimensions = dimensionAverages(reviews);
  const now = requestTime();


  return (
    <StoreScreen
      key={seller.id}
      seller={seller}
      initial={initial}
      items={listed}
      anchor={anchor}
      reviews={reviews}
      titles={titles}
      dimensions={dimensions}
      now={now}
    />
  );
}
