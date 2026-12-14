import { CameraIcon, MessagesIcon, TagIcon } from '@worldstreet/icons';
import { Skeleton } from '@/components/app/skeleton';
import { BannerCarousel } from '@/components/patterns/hero-banner-01/banner-carousel';
import { DealBanner, ShowcaseBanner } from '@/components/patterns/hero-banner-01/bold-banners';
import { CollectionBanner, PhotoBanner, SellerBanner } from '@/components/patterns/hero-banner-01/hero-banners';
import { useSpaLinks } from '@/features/shell/useSpaLinks';
import { t } from '@/shared/i18n';
import { rules } from '@ws/config/marketplace-rules';
import type { ListingWithSeller } from '@ws/lib/data/types';
import { discountPercent } from '@ws/lib/money';

const art = (name: string, alt = '') => ({ src: `/banners/${name}.webp`, alt });

function slides(listings: readonly ListingWithSeller[], place: string) {
  const pictured = listings.filter((l) => l.media[0]);
  const photo = (l: ListingWithSeller) => ({ src: l.media[0]!.url, alt: l.media[0]!.alt });
  const onePerCategory = pictured.filter((l, i) => pictured.findIndex((o) => o.category_id === l.category_id) === i);
  const collection = [...onePerCategory, ...pictured.filter((l) => !onePerCategory.includes(l))].slice(0, 5);
  const topDrop = Math.max(0, ...listings.map((l) => discountPercent(l.price_minor, l.was_minor) ?? 0));
  const sellerPhoto = pictured.find((l) => !collection.includes(l)) ?? pictured[0];

  return [
    <PhotoBanner
      key="discover"
      eyebrow={t('Shop · Discover · Connect')}
      title={t('Find amazing products worldwide')}
      body={t('Explore listings from trusted sellers, compare offers, and talk to the seller directly.')}
      action={{ label: t('Explore listings'), href: '/search' }}
      image={art('app', t('A woman on a sofa using her phone, with a shopping bag beside her'))}
    />,
    collection.length >= 3 && (
      <CollectionBanner
        key="near"
        title={t('Discover products from sellers around {place}', { place })}
        body={t('See what is for sale close to you, then widen the map to shop local and international sellers.')}
        action={{ label: t('Shop near you'), href: '/search?sort=nearest' }}
        images={collection.map(photo)}
      />
    ),
    topDrop > 0 && (
      <DealBanner
        key="deals"
        title={t('Unique products, amazing deals')}
        figure={{ prefix: t('Up to'), value: `${topDrop}%`, suffix: t('off') }}
        body={t('Real price drops set by sellers, not marked-up discounts.')}
        action={{ label: t('See best offers'), href: '/search?sort=discount&show=deal' }}
        images={[art('cut-headphones'), art('cut-watch'), art('cut-controller')]}
        tone="sunny"
      />
    ),
    sellerPhoto && (
      <SellerBanner
        key="sell"
        title={t('Sell your products to customers worldwide')}
        action={{ label: t('Start selling'), href: '/sell/new' }}
        image={photo(sellerPhoto)}
        benefits={[
          { icon: <CameraIcon />, title: t('List in minutes'), text: t('Add photos, a price and where you are.') },
          { icon: <TagIcon />, title: t('Set your own terms'), text: t('Fixed price, a range, or open to offers.') },
          { icon: <MessagesIcon />, title: t('Deal directly'), text: t('Buyers message you. You agree the rest.') },
        ]}
      />
    ),
    <ShowcaseBanner
      key="sellers"
      title={t('Connect with')}
      highlight={t('trusted sellers')}
      action={{ label: t('Meet the sellers'), href: '/stores' }}
      images={[art('cut-controller'), art('cut-handheld'), art('cut-pocket')]}
      decor={['star', 'spark', 'coin', 'plus', 'spark']}
      tone="ink"
    />,
  ].filter((slide) => !!slide);
}

export function HeroSlider({ listings, place }: { listings: readonly ListingWithSeller[]; place: string }) {
  const onLinkClick = useSpaLinks();
  return (
    <div onClick={onLinkClick}>
      <BannerCarousel label={t('Highlights')} interval={rules.home.heroAutoplayMs}>
        {slides(listings, place)}
      </BannerCarousel>
    </div>
  );
}

export function HeroSkeleton() {
  return <Skeleton className="h-72 w-full rounded-card md:h-104" />;
}
