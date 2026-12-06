import { Link } from "react-router-dom";
import { ArrowRightIcon } from "@worldstreet/icons";
import { Button } from "@/components/ui/button";
import { Highlights } from "@/features/home/Highlights";
import { ListingRail } from "@/features/home/ListingRail";
import { LocationRow } from "@/features/home/LocationRow";
import { SellBanner } from "@/features/home/SellBanner";
import { rules } from "@ws/config/marketplace-rules";
import { getHidden } from "@ws/features/hidden/server";
import { getRecentlyViewed } from "@ws/features/recent/server";
import { setLocation } from "@ws/features/location/actions";
import { getAnchor } from "@ws/features/location/server";
import { HERO_SLIDES } from "@ws/lib/copy/trust";
import { repos } from "@ws/lib/data";
import { formatCount } from "@ws/lib/format";
import { homeRails, nearbyCount } from "@ws/lib/home";
import { first } from "@ws/lib/search/params";
import { parseRadius, radiusParam } from "@ws/lib/search/radius";
import type { Metadata } from "next";

/* SCR-001 Home (flows B1, spec §4): location first (search is in the header),
   Recently viewed and Near you, then the hero (moved
   below Near you and the trust strip removed, owner's direction 7 Oct), then rails in B1 order with every listing shown once (R-013) and short rails left
   out (R-014). The radius is in the URL (R-011), as on /search. Header, category
   rail, Recently viewed and Because you saved arrive with Phases 1 and 2. */

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function HomePage({ searchParams }: PageProps<"/">) {
  const params = await searchParams;
  const radius = parseRadius(params.radius);
  const [{ anchor, inferred }, hidden, listings, recent] = await Promise.all([
    getAnchor(),
    getHidden(),
    repos.listings.list(),
    getRecentlyViewed(),
  ]);
  const input = { listings, anchor, radius, hidden };
  const rails = homeRails({ ...input, recent });
  const total = nearbyCount(input);

  const place = anchor.label;
  const scope = radius === null ? "from everywhere" : `near ${place}`;
  // Links keep the buyer's radius, so the next page shows what this one promised.
  const search = (query = "") => {
    const qs = new URLSearchParams(query);
    if (radius !== rules.location.defaultRadius) qs.set("radius", radiusParam(radius));
    const s = qs.toString();
    return s ? `/search?${s}` : "/search";
  };
  const returnTo = first(params.radius) ? `/?radius=${radiusParam(radius)}` : "/";

  return (
    <div className="flex flex-col gap-stack-xl">
      {/* F11: one h1. The hero's slides are h2s because they rotate. */}
      <h1 className="sr-only">WorldStore Marketplace: buy and sell near you</h1>
      <LocationRow anchor={anchor} inferred={inferred} radius={radius} returnTo={returnTo} action={setLocation} />
      {/* B1: returning buyers see what they looked at first; other rails skip those (R-013). */}
      {rails.recent && (
        <ListingRail
          id="recent"
          eyebrow="Pick up where you left off"
          title="Recently viewed"
          seeAll={{ href: "/saved", label: "Saved", srLabel: "listings" }}
          listings={rails.recent.listings}
          anchor={anchor}
        />
      )}

      {rails.near && (
        <ListingRail
          id="near"
          eyebrow={radius === null ? `Nearest to ${place} first` : `Within ${radius} km of ${place}`}
          title={radius === null ? "All listings" : "Near you"}
          seeAll={{ href: search("sort=nearest"), srLabel: `listings ${scope}, nearest first` }}
          listings={rails.near.listings}
          anchor={anchor}
        />
      )}
      {rails.nationwide && (
        <ListingRail
          id="nationwide"
          eyebrow={`Nothing within ${radius} km of ${place} yet`}
          title="From sellers across Nigeria"
          seeAll={{ href: "/search", srLabel: "listings from everywhere" }}
          listings={rails.nationwide.listings}
          anchor={anchor}
        />
      )}
      {/* The hero sits after the first rail (owner's direction, 7 Oct): listings first. */}
      <Highlights slides={HERO_SLIDES} />
      {rails.deals && (
        <ListingRail
          id="deals"
          eyebrow="Price drops"
          title={radius === null ? "Latest deals" : `Deals ${scope}`}
          seeAll={{ href: search("sort=discount"), srLabel: `listings ${scope}, biggest discount first` }}
          listings={rails.deals.listings}
          anchor={anchor}
        />
      )}

      <SellBanner />

      {rails.new && (
        <ListingRail
          id="new"
          eyebrow="Newest first"
          title={radius === null ? "Just listed" : `Just listed ${scope}`}
          seeAll={{ href: search("sort=newest"), srLabel: `listings ${scope}, newest first` }}
          listings={rails.new.listings}
          anchor={anchor}
        />
      )}
      {total > 0 && (
        <p className="flex justify-center">
          <Button asChild variant="secondary">
            <Link to={search()}>
              Browse all {formatCount(total)} listings{radius === null ? '' : ` ${scope}`}
              <ArrowRightIcon />
            </Link>
          </Button>
        </p>
      )}
    </div>
  );
}
