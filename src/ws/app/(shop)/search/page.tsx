import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { LocationRow } from "@/features/home/LocationRow";
import { ResultItem } from "@/features/marketplace/ResultItem";
import { FilterRail, FilterSheet, type FilterProps } from "@/features/search/Filters";
import { Pending } from "@/features/search/Pending";
import { ActiveFilters, EndOfResults, NoResults, ProhibitedResults, ResultsHeading } from "@/features/search/ResultsParts";
import { SaveSearchButton, SortMenu, ViewToggle } from "@/features/search/Toolbar";
import { rules } from "@ws/config/marketplace-rules";
import { setLocation } from "@ws/features/location/actions";
import { getHidden } from "@ws/features/hidden/server";
import { getAnchor } from "@ws/features/location/server";
import { MarkProhibited } from "@ws/features/search/MarkProhibited";
import { VIEW_COOKIE, parseView } from "@ws/features/search/view";
import { listingPath, repos } from "@ws/lib/data";
import { formatCount } from "@ws/lib/format";
import { filterChips } from "@ws/lib/search/filter-labels";
import { parseFilters } from "@ws/lib/search/filters";
import { correct, vocabulary } from "@ws/lib/search/spell";
import { suggest } from "@ws/lib/search/suggest";
import { first, hrefWith, type SearchParams } from "@ws/lib/search/params";
import { parseQuery, type ParsedQuery } from "@ws/lib/search/query";
import { parseRadius } from "@ws/lib/search/radius";
import { parsePage, runSearch } from "@ws/lib/search/run";
import { parseSort } from "@ws/lib/search/sort";

/* SCR-003 Search results (flows B2). Everything is in the URL (R-011):
   ?q=&cat=&min=&max=&sort=&radius=&page=. The page renders on the server from those
   and the buyer's area, so Back and shared links show exactly the same results. */

const PATH = "/search";

export async function generateMetadata({ searchParams }: PageProps<"/search">): Promise<Metadata> {
  const q = first((await searchParams).q)?.trim();
  return {
    title: q ? `${q} for sale near you` : "Search",
    // Result pages change constantly; category landing pages are what get indexed.
    robots: { index: false, follow: true },
  };
}

export default async function SearchPage({ searchParams }: PageProps<"/search">) {
  const params: SearchParams = await searchParams;
  const parsed = parseQuery(first(params.q));

  // EC-002: a listing id or link goes straight to the listing.
  if (parsed.kind === "listing-id") {
    const listing = await repos.listings.get(parsed.id);
    if (listing) redirect(listingPath(listing));
  }

  const [{ anchor, inferred }, hidden, categories, listings, jar] = await Promise.all([
    getAnchor(),
    getHidden(),
    repos.categories.list(),
    repos.listings.list(),
    cookies(),
  ]);
  const view = parseView(jar.get(VIEW_COOKIE)?.value);
  const radius = parseRadius(params.radius);
  const sort = parseSort(params.sort);
  const page = parsePage(params.page);
  const filters = parseFilters(params, categories.map((c) => c.id));
  // An id that matches no listing is searched as text, so it simply finds nothing.
  const query: ParsedQuery = parsed.kind === "listing-id" ? { kind: "text", raw: parsed.raw, tokens: [parsed.id] } : parsed;
  const returnTo = hrefWith(PATH, params, "page", null);
  const bar = <LocationRow anchor={anchor} inferred={inferred} radius={radius} returnTo={returnTo} action={setLocation} />;

  if (query.kind === "prohibited") {
    return (
      <div className="flex flex-col gap-stack-lg">
        <MarkProhibited term={parsed.raw} />
        <ResultsHeading query={parsed.raw} anchor={anchor} near={false} total={0} shown={0} />
        <ProhibitedResults />
      </div>
    );
  }

  const result = runSearch({
    listings,
    query,
    filters,
    anchor,
    radius,
    sort,
    page,
    hidden,
    city: anchor.city,
  });

  // "Did you mean…" (C16: a link, not an auto-correct), only when it finds more.
  const searchFor = (q: string) => runSearch({ listings, query: parseQuery(q) as ParsedQuery & { kind: "text" }, filters, anchor, radius, sort, page: 1, hidden, city: anchor.city });
  const corrected = query.kind === "text" ? correct(parsed.raw, vocabulary(listings, categories)) : null;
  const better = corrected && parseQuery(corrected).kind === "text" ? searchFor(corrected).total : 0;
  const didYouMean = corrected && better > result.total ? { q: corrected, total: better } : null;
  // Related searches: other ways in from this query (completions and categories).
  const related =
    query.kind === "text"
      ? suggest({ typed: parsed.raw, listings, categories, sellers: [], trending: [], max: rules.search.relatedShown })
          .filter((x) => x.kind === "query" || x.kind === "category")
          .map((x) => (x.kind === "category" ? { label: `${x.text} in ${x.name}`, href: `${PATH}?q=${encodeURIComponent(x.text)}&cat=${x.cat}` } : { label: x.text, href: `${PATH}?q=${encodeURIComponent(x.text)}` }))
      : [];

  const filterProps: FilterProps = {
    filters,
    facets: result.facets,
    radius,
    radiusCounts: result.radiusCounts,
    total: result.total,
    categories,
    params,
  };
  const applied = filterChips(filters, categories).length + (radius === rules.location.defaultRadiusKm ? 0 : 1);
  const thisPage = hrefWith(PATH, params, "page", null);
  // the filter controls start again from the URL whenever it changes
  const filterKey = thisPage;

  return (
    <Pending>
      {bar}
      <div className="flex gap-stack-xl">
        <aside aria-label="Filter results" className="hidden w-64 shrink-0 lg:block">
          <FilterRail key={filterKey} {...filterProps} />
        </aside>
        <div className="flex min-w-0 flex-1 flex-col gap-stack-lg">
          <div className="flex flex-wrap items-end justify-between gap-stack-md">
            <ResultsHeading query={parsed.raw} anchor={anchor} total={result.total} shown={result.shown.length} />
            <div className="flex flex-wrap items-center gap-stack-sm">
              <div className="lg:hidden">
                <FilterSheet key={filterKey} applied={applied} {...filterProps} />
              </div>
              {result.total > 0 && (
                <>
                  <SortMenu current={sort} params={params} />
                  <ViewToggle view={view} returnTo={thisPage} />
                </>
              )}
            </div>
          </div>
          {result.total > 0 && (
            <div>
              <SaveSearchButton href={thisPage} label={`${parsed.raw ? `“${parsed.raw}”` : "Everything"}${filterChips(filters, categories).map((c) => ` · ${c.label}`).join("")} near ${anchor.label}`} />
            </div>
          )}
          {didYouMean && (
            <p className="type-body">
              Did you mean{" "}
              <Link to={hrefWith(PATH, params, "q", didYouMean.q)} className="text-brand-text hover:underline">
                “{didYouMean.q}”
              </Link>
              ? <span className="text-fg-muted">({formatCount(didYouMean.total)} {didYouMean.total === 1 ? "result" : "results"})</span>
            </p>
          )}
          <ActiveFilters filters={filters} categories={categories} params={params} />

          {result.total === 0 ? (
            <NoResults
              anchor={anchor}
              radius={radius}
              radiusCounts={result.radiusCounts}
              filterCounts={result.filterCounts}
              filters={filters}
              categories={categories}
              params={params}
            />
          ) : (
            <>
              <ul aria-label="Listings" className={view === "list" ? "flex flex-col gap-stack-lg" : "grid grid-cols-2 gap-x-stack-grid gap-y-stack-lg md:grid-cols-3 xl:grid-cols-4"}>
                {result.shown.map((l) => (
                  <li key={l.id} className="min-w-0">
                    <ResultItem listing={l} anchor={anchor} layout={view === "list" ? "wide-row" : "medium"} />
                  </li>
                ))}
              </ul>
              {result.shown.length < result.total ? (
                <div className="flex flex-col items-center gap-stack-sm">
                  <p className="type-body-sm text-fg-muted">
                    You&apos;ve viewed {formatCount(result.shown.length)} of {formatCount(result.total)} results
                  </p>
                  <Button asChild variant="secondary">
                    <Link to={hrefWith(PATH, params, "page", String(page + 1))} preventScrollReset>
                      Show more results
                    </Link>
                  </Button>
                </div>
              ) : (
                <EndOfResults total={result.total} radius={radius} radiusCounts={result.radiusCounts} params={params} />
              )}
            </>
          )}
          {related.length > 0 && (
            <nav aria-labelledby="related-title" className="flex flex-col gap-stack-sm">
              <h2 id="related-title" className="type-heading-4">
                Related searches
              </h2>
              <ul className="flex flex-wrap gap-stack-xs">
                {related.map((r) => (
                  <li key={r.href}>
                    <Button asChild variant="secondary" size="sm">
                      <Link to={r.href}>{r.label}</Link>
                    </Button>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
      </div>
    </Pending>
  );
}
