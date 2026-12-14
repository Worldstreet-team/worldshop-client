import { ArrowRightIcon, MapPinIcon, StarIcon } from '@worldstreet/icons';
import { Link } from 'react-router-dom';
import { Skeleton } from '@/components/app/skeleton';
import { VerifiedBadge } from '@/components/app/verified-badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { t, tn } from '@/shared/i18n';
import { HOME_COUNTRY } from '@ws/lib/areas';
import { countryName } from '@ws/lib/country';
import type { SellerProfile } from '@ws/lib/data/types';
import { formatCount } from '@ws/lib/format';
import { CountryFlag } from './CountryFlag';

const initials = (name: string) => name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();

export function SellerTile({ seller, listings }: { seller: SellerProfile; listings: number }) {
  const href = `/seller/${seller.handle}`;
  const abroad = seller.country !== HOME_COUNTRY;
  const place = [seller.area.area, seller.area.city !== seller.area.area ? seller.area.city : '', abroad ? countryName(seller.country) : ''].filter(Boolean).join(', ');

  return (
    <article className="group/seller relative flex h-full flex-col items-center gap-stack-sm rounded-card bg-surface-default p-card-sm text-center transition-colors duration-standard hover:bg-surface-hover motion-reduce:transition-none">
      <Avatar size="xl" className="transition-transform duration-standard group-hover/seller:scale-105 motion-reduce:transition-none">
        {seller.logo && <AvatarImage src={seller.logo} alt="" />}
        <AvatarFallback>{initials(seller.shop_name)}</AvatarFallback>
      </Avatar>
      <div className="flex min-w-0 max-w-full flex-col items-center gap-1">
        <h3 className="flex max-w-full items-center gap-1 type-label text-fg">
          <Link to={href} className="truncate rounded-xs after:absolute after:inset-0">{seller.shop_name}</Link>
          {seller.verified && <VerifiedBadge label={t('Verified seller')} />}
        </h3>
        {seller.rating.count > 0 ? (
          <p className="flex items-center gap-1 type-body-sm tabular-nums">
            <StarIcon aria-hidden data-filled className="size-glyph-sm shrink-0 text-brand-solid" />
            <span>
              <span className="sr-only">{t('Rated')} </span>
              <span className="font-semibold text-fg">{seller.rating.average.toFixed(1)}</span>
              <span className="sr-only"> {t('out of 5')}, {tn(seller.rating.count, '{n} review', '{n} reviews', { n: formatCount(seller.rating.count) })}</span>
              <span aria-hidden className="text-fg-muted"> ({formatCount(seller.rating.count)})</span>
            </span>
          </p>
        ) : (
          <p className="type-caption text-fg-muted">{t('No reviews yet')}</p>
        )}
        <p className="flex max-w-full items-center gap-1 type-caption text-fg-muted">
          {abroad ? <CountryFlag code={seller.country} /> : <MapPinIcon aria-hidden className="size-glyph-sm shrink-0" />}
          <span className="truncate">{place}</span>
        </p>
        <p className="type-caption text-fg-muted">{tn(listings, '{n} listing', '{n} listings', { n: formatCount(listings) })}</p>
        {seller.top_rated && <Badge variant="warning" className="mt-1">{t('Top rated')}</Badge>}
      </div>
      <Button asChild variant="secondary" size="sm" className="relative z-1 mt-auto w-full max-sm:px-2">
        <Link to={href}>
          {t('View profile')}
          <span className="sr-only">: {seller.shop_name}</span>
          <ArrowRightIcon aria-hidden className="max-sm:hidden rtl:-scale-x-100" />
        </Link>
      </Button>
    </article>
  );
}

export function SellerTileSkeleton() {
  return (
    <div className="flex flex-col items-center gap-stack-sm rounded-card bg-surface-default p-card-sm">
      <Skeleton className="size-avatar-xl rounded-pill" />
      <Skeleton className="h-4 w-2/3" />
      <Skeleton className="h-3 w-1/2" />
      <Skeleton className="h-8 w-full rounded-pill" />
    </div>
  );
}
