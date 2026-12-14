import { EarthIcon, HeadsetIcon, MapPinIcon, MessagesIcon, ShieldCheckIcon } from '@worldstreet/icons';
import { Link } from 'react-router-dom';
import { t } from '@/shared/i18n';

const POINTS = [
  { icon: ShieldCheckIcon, title: t('Verified sellers'), text: t('Checked shops carry a badge'), href: '/stores' },
  { icon: MapPinIcon, title: t('Local sellers nearby'), text: t('Shop around your area first'), href: '/search?sort=nearest' },
  { icon: MessagesIcon, title: t('Connect directly'), text: t('Chat and agree with the seller'), href: '/help' },
  { icon: EarthIcon, title: t('Global marketplace'), text: t('Listings from many countries'), href: '/search?show=international' },
  { icon: HeadsetIcon, title: t('Help & safety'), text: t('Guides for buying safely'), href: '/help/safety' },
];

export function TrustStrip() {
  return (
    <ul aria-label={t('Why shop on WorldStore')} className="no-scrollbar flex snap-x gap-stack-xs overflow-x-auto rounded-card bg-surface-default p-stack-sm md:grid md:grid-cols-3 md:overflow-visible lg:grid-cols-5">
      {POINTS.map(({ icon: Icon, title, text, href }) => (
        <li key={title} className="min-w-0 max-md:shrink-0 max-md:snap-start">
          <Link to={href} className="flex h-full items-center gap-stack-sm rounded-panel p-stack-sm transition-colors duration-fast hover:bg-surface-strong motion-reduce:transition-none">
            <Icon aria-hidden className="size-icon-lg shrink-0 icon-gold" />
            <span className="flex min-w-0 flex-col max-md:whitespace-nowrap">
              <span className="type-label text-fg">{title}</span>
              <span className="type-caption text-fg-muted">{text}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
