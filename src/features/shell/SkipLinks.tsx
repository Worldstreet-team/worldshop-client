import { t } from '@/shared/i18n';
const LINK = 'sr-only rounded-pill bg-brand-solid type-label text-brand-on-solid focus:not-sr-only focus:fixed focus:top-2 focus:start-2 focus:z-skip focus:px-control-x focus:py-stack-xs';

export function SkipLinks({ footer = true }: { footer?: boolean }) {
  return (
    <nav aria-label={t('Skip links')}>
      <a href="#main" className={LINK}>{t('Skip to main content')}</a>
      <a href="#site-search" className={LINK}>{t('Skip to search')}</a>
      {footer && <a href="#footer" className={LINK}>{t('Skip to footer')}</a>}
    </nav>
  );
}
