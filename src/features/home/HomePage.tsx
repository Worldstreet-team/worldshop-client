import { useState } from 'react';
import {
  AwardIcon, BriefcaseIcon, ClockIcon, EarthIcon, FlashSaleIcon, MapPinIcon, PackageSearchIcon, RecentlyViewedIcon, StarIcon, TrendingUpIcon,
} from '@worldstreet/icons';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { CountryFlag } from '@/features/marketplace/CountryFlag';
import { LocationSelector } from '@/features/shell/header/LocationSelector';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { t } from '@/shared/i18n';
import { rules } from '@ws/config/marketplace-rules';
import { clearRecentlyViewed } from '@ws/features/recent/store';
import { countryName } from '@ws/lib/country';
import { internationalCountries } from '@ws/lib/home';
import { CategoryShowcase } from './CategoryShowcase';
import { FeaturedSellers } from './FeaturedSellers';
import { CarouselSkeleton, FeedBody, GridSkeleton, ListingCarousel, ListingGrid, ServiceList, ServiceSkeleton, TrendingBoard, TrendingSkeleton } from './FeedLayouts';
import { HeroSlider } from './HeroSlider';
import { useHeroSlides } from './heroSlides';
import { HomeSection, SectionMessage } from './HomeSection';
import { AppBanner, ClosingBanner, InternationalBanner, SellBanner } from './PromoBanners';
import { HeroSkeleton } from './skeletons';
import { TrustStrip } from './TrustStrip';
import { useFeaturedSellers, useHomeCatalogue, useHomeCategories, useHomeFeeds, useHomeScope, useRecentlyViewedListings } from './useHomeData';

const browseAll = (
  <Button asChild variant="secondary">
    <Link to="/search">{t('Browse all listings')}</Link>
  </Button>
);

export default function HomePage() {
  usePageTitle();
  const scope = useHomeScope();
  const feeds = useHomeFeeds(scope);
  const catalogue = useHomeCatalogue(scope);
  const hero = useHeroSlides();
  const categories = useHomeCategories(scope);
  const sellers = useFeaturedSellers(scope);
  const viewed = useRecentlyViewedListings(scope);
  const [country, setCountry] = useState<string | null>(null);

  const { anchor } = scope;
  const place = anchor.label;
  const abroad = feeds.international.listings;
  const countries = internationalCountries(abroad);
  const abroadShown = country && countries.includes(country) ? abroad.filter((l) => l.country === country) : abroad;

  return (
    <div className="flex flex-col gap-stack-xl">
      <h1 className="sr-only">{t('WorldStore: discover products and connect with sellers worldwide')}</h1>

      <div className="flex flex-col gap-stack-md">
        {hero.isPending || (!catalogue.data && (catalogue.isPending || !hero.data?.length)) ? (
          <HeroSkeleton />
        ) : (
          <HeroSlider slides={hero.data} listings={catalogue.data ?? []} place={place} />
        )}
        <TrustStrip />
      </div>

      <CategoryShowcase status={categories.status} tiles={categories.data ?? []} />

      <HomeSection
        id="featured"
        icon={<AwardIcon />}
        title={t('Featured listings')}
        subtitle={t('Hand-picked and promoted by sellers')}
        seeAll={{ href: '/search?show=featured', srLabel: t('featured listings') }}
        carousel
      >
        <FeedBody
          feed={feeds.featured}
          loading={<CarouselSkeleton per="five" />}
          empty={<SectionMessage icon={<AwardIcon />} title={t('No featured listings right now')} action={browseAll}>{t('Promoted listings appear here as sellers feature them.')}</SectionMessage>}
        >
          {(listings) => <ListingCarousel listings={listings} per="five" emphasis="featured" anchor={anchor} />}
        </FeedBody>
      </HomeSection>

      {viewed.data && viewed.data.length > 0 && (
        <HomeSection
          id="recently-viewed"
          icon={<RecentlyViewedIcon />}
          title={t('Recently viewed')}
          subtitle={t('Pick up where you left off')}
          actions={<Button type="button" variant="ghost" size="sm" onClick={clearRecentlyViewed}>{t('Clear')}</Button>}
          carousel
        >
          <ListingCarousel listings={viewed.data} per="six" anchor={anchor} />
        </HomeSection>
      )}

      <HomeSection
        id="new"
        icon={<ClockIcon />}
        title={t('Recently added')}
        subtitle={t('The latest from sellers, newest first')}
        seeAll={{ href: '/search?sort=newest', srLabel: t('listings, newest first') }}
      >
        <FeedBody
          feed={feeds.recent}
          loading={<GridSkeleton count={rules.home.gridPage} />}
          empty={<SectionMessage icon={<PackageSearchIcon />} title={t('Nothing has been listed yet')} action={<Button asChild><Link to="/sell/new">{t('Be the first to sell')}</Link></Button>} />}
        >
          {(listings) => <ListingGrid listings={listings} pageSize={rules.home.gridPage} emphasis="new" anchor={anchor} />}
        </FeedBody>
      </HomeSection>

      <HomeSection
        id="near"
        icon={<MapPinIcon />}
        title={t('Popular near you')}
        subtitle={t('Within {radius} km of {place}', { radius: rules.home.nearRadiusKm, place })}
        seeAll={{ href: '/search?sort=nearest&radius=25', srLabel: t('listings near {place}', { place }) }}
        actions={<LocationSelector variant="chip" />}
        tone="soft"
        carousel
      >
        <FeedBody
          feed={feeds.near}
          loading={<CarouselSkeleton per="four" />}
          empty={
            <SectionMessage icon={<MapPinIcon />} title={t('No listings near {place} yet', { place })} action={<LocationSelector variant="chip" />}>
              {t('Change your location to explore another market, or browse listings from everywhere.')}
            </SectionMessage>
          }
        >
          {(listings) => <ListingCarousel listings={listings} per="four" anchor={anchor} showDistance />}
        </FeedBody>
      </HomeSection>

      <HomeSection
        id="trending"
        icon={<TrendingUpIcon />}
        title={t('Trending listings')}
        subtitle={t('Getting the most views and enquiries right now')}
        seeAll={{ href: '/search?sort=popular', srLabel: t('listings, most popular first') }}
      >
        <FeedBody
          feed={feeds.trending}
          loading={<TrendingSkeleton />}
          empty={<SectionMessage icon={<TrendingUpIcon />} title={t('Nothing is trending yet')} action={browseAll}>{t('Listings show here as buyers view, save and ask about them.')}</SectionMessage>}
        >
          {(listings) => <TrendingBoard listings={listings} anchor={anchor} />}
        </FeedBody>
      </HomeSection>

      <HomeSection
        id="offers"
        icon={<FlashSaleIcon />}
        title={t('Best offers')}
        subtitle={t('Sellers who have lowered their price')}
        seeAll={{ href: '/search?sort=discount&show=deal', srLabel: t('listings on offer') }}
        tone="brand"
        carousel
      >
        <FeedBody
          feed={feeds.offers}
          loading={<CarouselSkeleton per="four" extraLine />}
          empty={<SectionMessage icon={<FlashSaleIcon />} title={t('No offers are running right now')} action={browseAll}>{t('When a seller drops a price, it shows up here.')}</SectionMessage>}
        >
          {(listings) => <ListingCarousel listings={listings} per="four" emphasis="offer" anchor={anchor} />}
        </FeedBody>
      </HomeSection>

      <InternationalBanner countries={countries} />

      <HomeSection
        id="top-rated"
        icon={<StarIcon />}
        title={t('Top-rated listings')}
        subtitle={t('Rated highly by buyers who reviewed them')}
        seeAll={{ href: '/search?sort=rating&show=reviewed', srLabel: t('listings, highest rated first') }}
      >
        <FeedBody
          feed={feeds.topRated}
          loading={<GridSkeleton count={4} />}
          empty={<SectionMessage icon={<StarIcon />} title={t('No listings have enough reviews yet')} action={browseAll}>{t('Ratings come only from buyer reviews, so this fills in as they arrive.')}</SectionMessage>}
        >
          {(listings) => <ListingGrid listings={listings} pageSize={4} anchor={anchor} />}
        </FeedBody>
      </HomeSection>

      <HomeSection
        id="international"
        icon={<EarthIcon />}
        title={t('International listings')}
        subtitle={t('From sellers outside {country}', { country: countryName(scope.country) })}
        seeAll={{ href: '/search?show=international', srLabel: t('international listings') }}
        carousel
      >
        {countries.length > 1 && (
          <div role="group" aria-label={t('Filter by country')} className="flex flex-wrap gap-stack-xs">
            <Chip selected={country === null} onClick={() => setCountry(null)}>{t('All countries')}</Chip>
            {countries.map((code) => (
              <Chip key={code} selected={country === code} onClick={() => setCountry(code)}>
                <CountryFlag code={code} />
                {countryName(code)}
              </Chip>
            ))}
          </div>
        )}
        <FeedBody
          feed={{ ...feeds.international, listings: abroadShown }}
          loading={<CarouselSkeleton per="four" />}
          empty={<SectionMessage icon={<EarthIcon />} title={t('No international listings yet')} action={browseAll}>{t('Listings from sellers in other countries will be shown here.')}</SectionMessage>}
        >
          {(listings) => <ListingCarousel key={country ?? 'all'} listings={listings} per="four" anchor={anchor} />}
        </FeedBody>
      </HomeSection>

      <HomeSection
        id="services"
        icon={<BriefcaseIcon />}
        title={t('Services and other listings')}
        subtitle={t('Repairs, events, lessons and more from local providers')}
        seeAll={{ href: '/search?cat=services', srLabel: t('services') }}
        carousel
      >
        <FeedBody
          feed={feeds.services}
          loading={<ServiceSkeleton />}
          empty={<SectionMessage icon={<BriefcaseIcon />} title={t('No services are listed yet')} action={<Button asChild variant="secondary"><Link to="/sell/new">{t('Offer a service')}</Link></Button>} />}
        >
          {(listings) => <ServiceList listings={listings} anchor={anchor} />}
        </FeedBody>
      </HomeSection>

      <div className="grid gap-stack-lg lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-8">
          <FeaturedSellers status={sellers.status} sellers={sellers.data ?? []} retry={() => void sellers.refetch()} />
        </div>
        <SellBanner className="lg:col-span-4" />
      </div>

      <AppBanner />
      <ClosingBanner total={catalogue.data?.length ?? 0} />
    </div>
  );
}
