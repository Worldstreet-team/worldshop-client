import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { ListingScreen } from "@/features/listing/ListingScreen";
import { conditionLabel } from "@ws/lib/condition";
import { getHidden } from "@ws/features/hidden/server";
import { getAnchor } from "@ws/features/location/server";
import { listingPath, matchListingParam, parseListingParam, repos, type ListingStatus } from "@ws/lib/data";
import { deliveryFee, summariseDelivery } from "@ws/lib/delivery";
import { formatCurrency, formatPrice } from "@ws/lib/money";
import { availability } from "@ws/lib/availability";
import { buyerTotal } from "@ws/lib/pricing";
import { sellerOtherListings, similarListings } from "@ws/lib/related";
import { dimensionAverages } from "@ws/lib/reviews";
import { requestTime, siteOrigin } from "@ws/lib/site";
import { t } from '@/shared/i18n';

/* SCR-004 Listing detail (flows B3, spec §7), eBay's layout: gallery left, the buy box
   right from 1024px (stacked below that), with the page's one h1 in the title block.
   Price, delivery to the buyer's area, returns and the escrow line sit above the fold on
   a 375×812 phone (§18 stage 3), and a sticky buy bar replaces the bottom nav there.
   Old or wrong slugs redirect to the canonical /listing/:id-:slug (R-011). */

const EVERY_STATUS: ListingStatus[] = ["draft", "in_review", "live", "rejected", "paused", "reserved", "sold", "ended", "removed"];

async function load(slug: string) {
  const known = matchListingParam(slug, await repos.listings.list({ status: EVERY_STATUS }));
  if (known) return { parsed: { id: known.listing.id, slug: known.slug }, listing: known.listing };
  const parsed = parseListingParam(slug);
  return parsed ? { parsed, listing: await repos.listings.get(parsed.id) } : null;
}

/* Link previews (blueprint F16): listings get shared on WhatsApp, so the preview says
   price, condition and area. Never a phone number or an address. */
export async function generateMetadata({ params }: PageProps<"/listing/[slug]">): Promise<Metadata> {
  const listing = (await load((await params).slug))?.listing;
  if (!listing || availability(listing) === "gone") return { title: t("Listing not found"), robots: { index: false } };
  const price = `${formatCurrency(listing.price_minor)}${listing.price_period ? ` per ${listing.price_period}` : ""}`;
  const description = [price, listing.category.kind === "property" ? null : conditionLabel(listing.condition), `${listing.location.area}, ${listing.location.city}`]
    .filter(Boolean)
    .join(" · ");
  const url = listingPath(listing);
  return {
    title: listing.title,
    description,
    alternates: { canonical: url },
    openGraph: { title: listing.title, description, url, type: "website" },
    twitter: { card: "summary_large_image", title: listing.title, description },
  };
}

export default async function ListingPage({ params }: PageProps<"/listing/[slug]">) {
  const found = await load((await params).slug);
  if (!found?.listing) notFound();
  const { listing, parsed } = found;
  // Removed, draft, in-review and rejected listings were never public, or no longer are.
  const state = availability(listing);
  if (state === "gone") notFound();
  if (parsed.slug !== listing.slug) permanentRedirect(listingPath(listing));
  const [{ anchor }, hidden, itemReviews, sellerReviews, visibleListings, sellerListings] = await Promise.all([
    getAnchor(),
    getHidden(),
    repos.reviews.forListing(listing.id),
    repos.reviews.forSeller(listing.seller_id),
    repos.listings.list(),
    repos.listings.list({ seller_id: listing.seller_id, status: EVERY_STATUS }),
  ]);
  const related = { listing, all: visibleListings, anchor, hidden };
  const similar = similarListings(related);
  const fromSeller = sellerOtherListings(related);
  // Reviews on the seller tab name what was bought, including items no longer on sale.
  const titles = Object.fromEntries(sellerListings.map((l) => [l.id, l.title]));

  const goods = listing.category.kind === "goods";
  const summary = summariseDelivery(listing.delivery, anchor.city === listing.location.city);
  const fee = deliveryFee(summary);
  // One total for the buy box and the sticky bar (R-020).
  const total = goods && fee !== null && fee > 0 ? `${t("Total to {place}", { place: anchor.label })} ${formatPrice(buyerTotal({ item_minor: listing.price_minor, delivery_minor: fee }))}` : undefined;
  const price = `${formatCurrency(listing.price_minor)}${listing.price_period ? ` per ${listing.price_period}` : ""}`;
  const path = listingPath(listing);

  return (
    <ListingScreen
      key={listing.id}
      listing={listing}
      state={state}
      anchor={anchor}
      total={total}
      now={requestTime()}
      path={path}
      share={{ url: `${await siteOrigin()}${path}`, title: listing.title, text: `${listing.title}, ${price} on WorldStore` }}
      similar={similar}
      fromSeller={fromSeller}
      itemReviews={itemReviews}
      sellerReviews={sellerReviews}
      dimensions={dimensionAverages(sellerReviews)}
      titles={titles}
    />
  );
}
