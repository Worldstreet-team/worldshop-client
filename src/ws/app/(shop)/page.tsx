import { Link } from "react-router-dom";
import { ArrowRightIcon } from "@worldstreet/icons";
import { Button } from "@/components/ui/button";
import { CategoryShowcase } from "@/features/home/CategoryShowcase";
import { HomeBanner, PhoneBanner } from "@/features/home/HomeBanner";
import { ListingRail } from "@/features/home/ListingRail";
import { rules } from "@ws/config/marketplace-rules";
import { getHidden } from "@ws/features/hidden/server";
import { getRecentlyViewed } from "@ws/features/recent/server";
import { getAnchor } from "@ws/features/location/server";
import { repos } from "@ws/lib/data";
import { formatCount } from "@ws/lib/format";
import { homeRails, nearbyCount } from "@ws/lib/home";
import { parseRadius, radiusParam } from "@ws/lib/search/radius";
import type { Metadata } from "next";
import { t } from '@/shared/i18n';

/* SCR-001 Home (flows B1, spec §4): search and location are in the header,
   the one banner directly under it, then the latest listings (owner's direction, 8 Dec), then the other rails.
   Phones lead with the listings and take the banners between the sections with every listing shown once (R-013) and short rails left
   out (R-014). The radius is in the URL (R-011), as on /search. Header, category
   rail, Recently viewed and Because you saved arrive with Phases 1 and 2. */

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function HomePage({ searchParams }: PageProps<"/">) {
  const params = await searchParams;
  const radius = parseRadius(params.radius);
  const [{ anchor }, hidden, listings, recent] = await Promise.all([
    getAnchor(),
    getHidden(),
    repos.listings.list(),
    getRecentlyViewed(),
  ]);
  const input = { listings, anchor, radius, hidden };
  const rails = homeRails({ ...input, recent });
  const total = nearbyCount(input);

  const place = anchor.label;
  const scope = radius === null ? t("from everywhere") : t("near {place}", { place });
  // Links keep the buyer's radius, so the next page shows what this one promised.
  const search = (query = "") => {
    const qs = new URLSearchParams(query);
    if (radius !== rules.location.defaultRadius) qs.set("radius", radiusParam(radius));
    const s = qs.toString();
    return s ? `/search?${s}` : "/search";
  };

  const shown = listings.filter((l) => !hidden.listings.has(l.id) && !hidden.sellers.has(l.seller_id));
  // phones get one banner after each section that is on the page
  let next = 0;
  const banner = () => <PhoneBanner listings={shown} at={next++} />;

  return (
    <div className="flex flex-col gap-stack-xl">
      {/* F11: one h1. The hero's slides are h2s because they rotate. */}
      <h1 className="sr-only">{t("WorldStore Marketplace: buy and sell near you")}</h1>
      <HomeBanner listings={shown} />
      {rails.new && (
        <ListingRail
          id="new"
          eyebrow={t("Newest first")}
          title={t("Just listed")}
          seeAll={{ href: "/search?sort=newest", srLabel: t("listings from everywhere") }}
          listings={rails.new.listings}
          anchor={anchor}
        />
      )}
      {rails.new && banner()}
      <CategoryShowcase />
      {banner()}
      {/* B1: returning buyers see what they looked at; later rails skip those (R-013). */}
      {rails.recent && (
        <ListingRail
          id="recent"
          eyebrow={t("Pick up where you left off")}
          title={t("Recently viewed")}
          seeAll={{ href: "/saved", label: t("Saved"), srLabel: t("listings") }}
          listings={rails.recent.listings}
          anchor={anchor}
        />
      )}
      {rails.recent && banner()}

      {rails.near && (
        <ListingRail
          id="near"
          eyebrow={radius === null ? t("Nearest to {place} first", { place }) : t("Within {radius} km of {place}", { radius, place })}
          title={radius === null ? t("All listings") : t("Near you")}
          seeAll={{ href: search("sort=nearest"), srLabel: t("listings {scope}, nearest first", { scope }) }}
          listings={rails.near.listings}
          anchor={anchor}
        />
      )}
      {rails.near && banner()}
      {rails.nationwide && (
        <ListingRail
          id="nationwide"
          eyebrow={t("Nothing within {radius} km of {place} yet", { radius: radius!, place })}
          title={t("From sellers across Nigeria")}
          seeAll={{ href: "/search", srLabel: t("listings from everywhere") }}
          listings={rails.nationwide.listings}
          anchor={anchor}
        />
      )}
      {rails.nationwide && banner()}
      {rails.deals && (
        <ListingRail
          id="deals"
          eyebrow={t("Price drops")}
          title={radius === null ? t("Latest deals") : t("Deals {scope}", { scope })}
          seeAll={{ href: search("sort=discount"), srLabel: t("listings {scope}, biggest discount first", { scope }) }}
          listings={rails.deals.listings}
          anchor={anchor}
        />
      )}
      {rails.deals && banner()}

      {total > 0 && (
        <p className="flex justify-center">
          <Button asChild variant="secondary">
            <Link to={search()}>
              {t('Browse all {count} listings', { count: formatCount(total) })}{radius === null ? '' : ` ${scope}`}
              <ArrowRightIcon className="rtl:-scale-x-100" />
            </Link>
          </Button>
        </p>
      )}
    </div>
  );
}
