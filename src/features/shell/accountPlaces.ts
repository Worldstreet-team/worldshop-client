import { HandCoinsIcon, HeartIcon, InboxIcon, SettingsIcon, StoreIcon } from '@worldstreet/icons';
import { t } from '@/shared/i18n';

export const ACCOUNT_PLACES = [
  { label: t('Saved'), href: '/saved', icon: HeartIcon },
  { label: t('Inbox'), href: '/inbox', icon: InboxIcon },
  { label: t('Offers'), href: '/offers', icon: HandCoinsIcon },
  { label: t('Seller Hub'), href: '/vendor', icon: StoreIcon },
  { label: t('Account settings'), href: '/account', icon: SettingsIcon },
];
