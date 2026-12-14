import type { ReactNode } from 'react';
import { AppStoreIcon, ArrowRightIcon, CheckIcon, EarthIcon, GooglePlayIcon, ShieldCheckIcon, StoreIcon } from '@worldstreet/icons';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CountryFlag } from '@/features/marketplace/CountryFlag';
import { cn } from '@/lib/utils';
import { currency, t, tn } from '@/shared/i18n';
import { countryName } from '@ws/lib/country';
import { formatCount } from '@ws/lib/format';
import { APP_LINKS, hasApp } from './appLinks';

export function InternationalBanner({ countries }: { countries: readonly string[] }) {
  return (
    <section data-tone="ink" aria-labelledby="home-global-banner" className="relative isolate overflow-hidden rounded-card">
      <EarthIcon aria-hidden className="absolute -end-10 -top-10 -z-1 size-72 text-surface-hover" />
      <div className="flex flex-col gap-stack-md p-card lg:flex-row lg:items-center lg:justify-between">
        <div className="flex max-w-xl flex-col gap-stack-sm">
          <p className="type-overline text-brand-text">{t('International marketplace')}</p>
          <h2 id="home-global-banner" className="type-heading-1">{t('Shop the world from where you are')}</h2>
          <p className="type-body text-fg-secondary">
            {t('Discover listings from sellers in other countries. Every price is shown in {currency}, next to what the seller asked.', { currency })}
          </p>
          {countries.length > 0 && (
            <ul aria-label={t('Countries with listings')} className="flex flex-wrap gap-stack-xs pt-stack-xs">
              {countries.slice(0, 6).map((code) => (
                <li key={code} className="flex h-control-sm items-center gap-icon-gap rounded-pill bg-surface-hover px-3 type-label-sm text-fg">
                  <CountryFlag code={code} />
                  {countryName(code)}
                </li>
              ))}
            </ul>
          )}
        </div>
        <Button asChild size="lg" className="self-start lg:self-center">
          <Link to="/search?show=international">
            {t('Explore international listings')}
            <ArrowRightIcon aria-hidden className="rtl:-scale-x-100" />
          </Link>
        </Button>
      </div>
    </section>
  );
}

const SELL_POINTS = [t('List products or services in minutes'), t('Reach buyers near you and abroad'), t('Chat and close the deal your way')];

export function SellBanner({ className }: { className?: string }) {
  return (
    <section aria-labelledby="home-sell-banner" className={cn('relative isolate flex flex-col justify-between gap-stack-md overflow-hidden rounded-card bg-brand-solid p-card-sm text-brand-on-solid md:p-card', className)}>
      <StoreIcon aria-hidden className="absolute -end-6 -bottom-6 -z-1 size-40 text-brand-solid-hover" />
      <div className="flex flex-col gap-stack-sm">
        <p className="type-overline">{t('For individuals and businesses')}</p>
        <h2 id="home-sell-banner" className="type-heading-1">{t('Start selling on WorldStore')}</h2>
        <ul className="flex flex-col gap-1 pt-stack-xs">
          {SELL_POINTS.map((point) => (
            <li key={point} className="flex items-start gap-icon-gap type-body-sm">
              <CheckIcon aria-hidden className="mt-0.5 size-glyph-sm shrink-0" />
              {point}
            </li>
          ))}
        </ul>
      </div>
      <Button asChild variant="inverse" size="lg" className="self-start">
        <Link to="/sell/new">
          {t('Become a seller')}
          <ArrowRightIcon aria-hidden className="rtl:-scale-x-100" />
        </Link>
      </Button>
    </section>
  );
}

function StoreButton({ href, icon, store }: { href?: string; icon: ReactNode; store: string }) {
  const body = (
    <>
      {icon}
      <span className="flex flex-col items-start leading-none">
        <span className="type-caption">{href ? t('Get it on') : t('Coming soon to')}</span>
        <span className="type-label">{store}</span>
      </span>
    </>
  );
  const classes = 'flex h-control-xl items-center gap-stack-sm rounded-control bg-inverse-solid px-control-x text-inverse-on-solid [&_svg]:size-icon-md';
  if (!href) return <span aria-disabled className={cn(classes, 'opacity-dim')}>{body}</span>;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cn(classes, 'transition-colors duration-fast hover:bg-inverse-solid-hover motion-reduce:transition-none')}>
      {body}
    </a>
  );
}

export function AppBanner() {
  return (
    <section aria-labelledby="home-app-banner" className="grid overflow-hidden rounded-card bg-surface-default md:grid-cols-2">
      <div className="flex flex-col justify-center gap-stack-sm p-card">
        {!hasApp && <Badge variant="info">{t('Coming soon')}</Badge>}
        <h2 id="home-app-banner" className="type-heading-1">{t('WorldStore in your pocket')}</h2>
        <p className="max-w-md type-body text-fg-secondary">
          {hasApp
            ? t('Browse listings, save what you like and reply to sellers wherever you are.')
            : t('The WorldStore app is on its way for iPhone and Android. Until then, the site works on any phone.')}
        </p>
        <div className="flex flex-wrap gap-stack-sm pt-stack-xs">
          <StoreButton href={APP_LINKS.ios} icon={<AppStoreIcon aria-hidden />} store="App Store" />
          <StoreButton href={APP_LINKS.android} icon={<GooglePlayIcon aria-hidden />} store="Google Play" />
        </div>
      </div>
      <img
        src="/banners/app.webp"
        alt={t('A woman on a sofa using her phone, with a shopping bag beside her')}
        loading="lazy"
        className="h-56 w-full object-cover md:h-full md:max-h-80"
      />
    </section>
  );
}

export function ClosingBanner({ total }: { total: number }) {
  return (
    <section aria-labelledby="home-closing-banner" className="flex flex-col gap-stack-md rounded-card bg-brand-bg-subtle p-card-sm md:flex-row md:items-center md:justify-between md:px-card">
      <div className="flex items-start gap-stack-sm">
        <ShieldCheckIcon aria-hidden className="size-icon-lg shrink-0 text-fg" />
        <div className="flex flex-col gap-1">
          <h2 id="home-closing-banner" className="type-heading-3">{t('Deal with confidence')}</h2>
          <p className="max-w-xl type-body-sm text-fg-secondary">
            {t('Meet in a public place, check the item before you pay, and keep the conversation on WorldStore.')}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap gap-stack-sm">
        <Button asChild variant="ghost">
          <Link to="/help/safety">{t('Safety tips')}</Link>
        </Button>
        <Button asChild variant="inverse">
          <Link to="/search">
            {total > 0 ? tn(total, 'Browse {n} listing', 'Browse all {n} listings', { n: formatCount(total) }) : t('Browse all listings')}
            <ArrowRightIcon aria-hidden className="rtl:-scale-x-100" />
          </Link>
        </Button>
      </div>
    </section>
  );
}
