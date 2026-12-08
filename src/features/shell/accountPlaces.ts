import { HandCoinsIcon, HeartIcon, InboxIcon, SettingsIcon, StoreIcon } from '@worldstreet/icons';
import { t } from '@/shared/i18n';

/* The places a buyer and seller come back to. No Orders entry: nothing is bought on
   the platform. */
export const ACCOUNT_PLACES = [
  { label: t('Saved'), href: '/saved', icon: HeartIcon },
  { label: t('Inbox'), href: '/inbox', icon: InboxIcon },
  { label: t('Offers'), href: '/offers', icon: HandCoinsIcon },
  { label: t('Seller Hub'), href: '/vendor', icon: StoreIcon },
  { label: t('Account settings'), href: '/account', icon: SettingsIcon },
];
