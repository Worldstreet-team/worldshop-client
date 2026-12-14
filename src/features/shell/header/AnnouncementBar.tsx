import { ArrowRightIcon, EarthIcon, StoreIcon } from '@worldstreet/icons';
import { Link } from 'react-router-dom';
import { t } from '@/shared/i18n';
import { CurrencyControl, LanguageControl } from './LocaleControls';

const LINK = 'rounded-xs type-label-sm whitespace-nowrap text-fg hover:underline';

export function AnnouncementBar() {
  return (
    <div data-slot="shop-announcement" data-tone="brand">
      <div className="mx-auto flex h-control-md max-w-page items-center gap-stack-sm px-gutter md:gap-stack-md">
        <p className="flex min-w-0 items-center gap-icon-gap type-label-sm text-fg max-md:hidden">
          <EarthIcon aria-hidden className="size-icon-sm shrink-0" />
          <span className="truncate">{t('Buy, sell and discover products from anywhere in the world')}</span>
        </p>
        <Link to="/sell/new" className={`flex min-w-0 items-center gap-icon-gap md:hidden ${LINK}`}>
          <StoreIcon aria-hidden className="size-icon-sm shrink-0" />
          <span className="truncate">{t('Sell on WorldStore')}</span>
          <ArrowRightIcon aria-hidden className="size-glyph-sm shrink-0 rtl:-scale-x-100" />
        </Link>
        <span className="flex-1" />
        <Link to="/help" className={`max-md:hidden ${LINK}`}>{t('Help & Contact')}</Link>
        <Link to="/help/safety" className={`max-lg:hidden ${LINK}`}>{t('Buyer protection')}</Link>
        <div className="flex shrink-0 items-center">
          <LanguageControl trigger="icon" className="md:hidden" />
          <LanguageControl trigger="bar" className="max-md:hidden" />
          <CurrencyControl trigger="bar" className="lg:hidden" />
        </div>
      </div>
    </div>
  );
}
