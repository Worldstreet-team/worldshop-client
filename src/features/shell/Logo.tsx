import { Link } from 'react-router-dom';
import { t } from '@/shared/i18n';

export function Logo() {
  return (
    <Link to="/" aria-label={t('WorldStore home')} className="flex shrink-0 items-center gap-stack-xs rounded-xs">
      <img src="/worldstore-mark.svg" alt="" width={32} height={32} className="rounded-sm" />
      <span aria-hidden className="type-heading-4 max-sm:sr-only">WorldStore</span>
    </Link>
  );
}
