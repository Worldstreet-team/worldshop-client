import { BadgeCheckIcon, CameraIcon, WalletIcon } from '@worldstreet/icons';
import { BannerCarousel } from '@/components/patterns/hero-banner-01/banner-carousel';
import { DealBanner, ShowcaseBanner } from '@/components/patterns/hero-banner-01/bold-banners';
import { CollectionBanner, PhotoBanner, SellerBanner } from '@/components/patterns/hero-banner-01/hero-banners';
import { useSpaLinks } from '@/features/shell/useSpaLinks';
import { useIsMobile } from '@/lib/use-media-query';
import { rules } from '@ws/config/marketplace-rules';
import { ESCROW, inspectionLine } from '@ws/lib/copy/escrow';
import type { ListingWithSeller } from '@ws/lib/data/types';
import { discountPercent } from '@ws/lib/money';
import { t } from '@/shared/i18n';

/* The home page's banners. From md they are one carousel under the header; phones show
   products first and meet the same banners one at a time between the sections (as eBay
   does). The deal figure is the biggest real price drop, and the calmer slides use listing
   photos; the rest is the design system's campaign art. */

const art = (name: string, alt = '') => ({ src: `/banners/${name}.webp`, alt });

/** The banners in the order they matter. Selling is apart: only the carousel shows it. */
function banners(listings: readonly ListingWithSeller[]) {
  const pictured = listings.filter((l) => l.media[0]);
  const photo = (l: ListingWithSeller) => ({ src: l.media[0]!.url, alt: l.media[0]!.alt });
  const topDrop = Math.max(0, ...listings.map((l) => discountPercent(l.price_minor, l.was_minor) ?? 0));

  // listings are filed under departments, so phones are found under electronics
  const gadget = pictured.find((l) => /phone|electronic/.test(l.category_id));
  const rest = pictured.filter((l) => l !== gadget);
  // one per department first, so the collection reads as a marketplace and not one shelf
  const firsts = rest.filter((l, i) => rest.findIndex((o) => o.category_id === l.category_id) === i);
  const mixed = [...firsts, ...rest.filter((l) => !firsts.includes(l))];
  const collection = mixed.slice(0, 5);
  const seller = mixed.slice(5).find((l) => l.category_id !== gadget?.category_id) ?? mixed[0];
  const electronics = gadget && { label: t('Shop electronics'), href: `/search?cat=${gadget.category_id}` };

  const promos = [
    topDrop > 0 && (
      <DealBanner
        key="deals"
        title={t('Price drops')}
        figure={{ prefix: t('Up to'), value: `${topDrop}%`, suffix: t('off') }}
        body={t('Sellers who have lowered their prices.')}
        action={{ label: t('See deals'), href: '/search?sort=discount' }}
        images={[art('cut-headphones'), art('cut-watch'), art('cut-controller')]}
        tone="sunny"
      />
    ),
    <PhotoBanner
      key="sofa"
      title={t('Shop from your sofa')}
      body={t('Browse nearby and chat with sellers from your phone.')}
      action={{ label: t('Start shopping'), href: '/search' }}
      image={art('app', t('A woman on a sofa using her phone, with a shopping bag beside her'))}
    />,
    electronics && (
      <ShowcaseBanner
        key="games"
        title={t('Everything for')}
        highlight={t('game night')}
        action={electronics}
        images={[art('cut-controller'), art('cut-handheld'), art('cut-pocket')]}
        decor={['star', 'spark', 'coin', 'plus', 'spark']}
        tone="ink"
      />
    ),
    <CollectionBanner
      key="welcome"
      title={t('Buy and sell near you')}
      body={ESCROW.held}
      action={{ label: t('How escrow works'), href: ESCROW.learnMoreHref }}
      images={collection.map(photo)}
    />,
    gadget && electronics && (
      <PhotoBanner
        key="inspect"
        eyebrow={t('Phones and electronics')}
        title={t('Check it before the seller is paid')}
        body={inspectionLine(rules.escrow.inspectionHours.phones, t('Phones and electronics'))}
        action={electronics}
        image={photo(gadget)}
      />
    ),
  ].filter((banner) => !!banner);
  const sell = seller && (
    <SellerBanner
      key="sell"
      title={t('Open your shop in minutes')}
      action={{ label: t('Start selling'), href: '/vendor' }}
      image={photo(seller)}
      benefits={[
        { icon: <CameraIcon />, title: t('Snap a few photos'), text: t('Show the item as it is.') },
        { icon: <BadgeCheckIcon />, title: t('Set your price'), text: t('Choose how buyers get it.') },
        { icon: <WalletIcon />, title: t('Get paid'), text: ESCROW.payout },
      ]}
    />
  );
  return { promos, sell };
}

/** The carousel under the header, from md up. */
export function HomeBanner({ listings }: { listings: readonly ListingWithSeller[] }) {
  const onLinkClick = useSpaLinks();
  if (useIsMobile()) return null;
  const { promos, sell } = banners(listings);

  return (
    <div onClick={onLinkClick}>
      <BannerCarousel label={t('Highlights')} interval={rules.home.heroAutoplayMs}>
        {promos}
        {sell}
      </BannerCarousel>
    </div>
  );
}

/** One banner between two sections, on phones. Past the last banner it renders nothing. */
export function PhoneBanner({ listings, at }: { listings: readonly ListingWithSeller[]; at: number }) {
  const onLinkClick = useSpaLinks();
  if (!useIsMobile()) return null;
  const banner = banners(listings).promos[at];
  // edge to edge: out of the page's gutter, and square so no corners show against the screen
  return banner ? <div onClick={onLinkClick} className="-mx-gutter *:rounded-none">{banner}</div> : null;
}
