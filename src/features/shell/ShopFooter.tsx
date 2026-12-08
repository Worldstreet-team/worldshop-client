import { ChevronDownIcon } from '@worldstreet/icons';
import { Link } from 'react-router-dom';
import { ESCROW } from '@ws/lib/copy/escrow';
import { Logo } from './Logo';
import { t } from '@/shared/i18n';

/* Four columns on desktop; on phones each is a <details>, one open at a time. */

const COLUMNS = [
  {
    title: t('Buy'),
    links: [
      { label: t('All categories'), href: '/categories' },
      { label: t('Deals'), href: '/search?sort=discount' },
      { label: t('Saved'), href: '/saved' },
      { label: t('How escrow works'), href: ESCROW.learnMoreHref },
    ],
  },
  {
    title: t('Sell'),
    links: [
      { label: t('Start selling'), href: '/vendor' },
      { label: t('Create a listing'), href: '/sell/new' },
      { label: t('Seller Hub'), href: '/vendor' },
      { label: t('Selling fees'), href: '/help/fees' },
    ],
  },
  {
    title: t('Help & safety'),
    links: [
      { label: t('Help centre'), href: '/help' },
      { label: t('Buyer protection'), href: '/help/buyer-protection' },
      { label: t('Safety tips'), href: '/help/safety' },
    ],
  },
  {
    title: t('About'),
    links: [
      { label: t('About WorldStore'), href: '/help/about' },
      { label: t('Top rated sellers'), href: '/help/top-rated-sellers' },
      { label: t('Prohibited items'), href: '/help/prohibited-items' },
    ],
  },
];

const LEGAL = [
  { label: t('Privacy'), href: '/help/privacy' },
  { label: t('Terms'), href: '/help/terms' },
  { label: t('Cookies'), href: '/help/cookies' },
];

const LINK = 'type-body-sm text-fg-secondary hover:text-fg hover:underline';

function Links({ links }: { links: { label: string; href: string }[] }) {
  return (
    <ul className="flex flex-col gap-stack-sm">
      {links.map((l) => <li key={l.label}><Link to={l.href} className={LINK}>{l.label}</Link></li>)}
    </ul>
  );
}

export function ShopFooter() {
  return (
    <footer id="footer" tabIndex={-1} className="mx-auto flex w-full max-w-page flex-col gap-stack-xl px-gutter py-section">
      <div className="flex flex-col gap-stack-lg lg:flex-row lg:justify-between">
        <div className="flex max-w-xs flex-col items-start gap-stack-sm">
          <Logo />
          <p className="type-body-sm text-fg-muted">{ESCROW.tagline}</p>
        </div>
        <nav aria-label={t('Footer')} className="hidden grid-cols-4 gap-x-stack-xl md:grid">
          {COLUMNS.map((col) => (
            <div key={col.title} className="flex flex-col gap-stack-md">
              <h2 className="type-label font-semibold">{col.title}</h2>
              <Links links={col.links} />
            </div>
          ))}
        </nav>
        <nav aria-label={t('Footer')} className="flex flex-col md:hidden">
          {COLUMNS.map((col) => (
            <details key={col.title} name="footer" className="group">
              <summary className="flex min-h-control-lg cursor-pointer list-none items-center justify-between type-label font-semibold">
                {col.title}
                <ChevronDownIcon aria-hidden className="size-icon-sm group-open:rotate-180" />
              </summary>
              <div className="pb-stack-md"><Links links={col.links} /></div>
            </details>
          ))}
        </nav>
      </div>
      <div className="flex flex-col gap-stack-sm md:flex-row md:justify-between">
        <p className="type-caption text-fg-muted">© {new Date().getFullYear()} WorldStore. {t('Sellers price in naira. Other currencies are estimates at today’s rate.')}</p>
        <ul className="flex flex-wrap gap-x-stack-md gap-y-stack-xs">
          <li className="type-body-sm text-fg-muted">{t('Design system by')} <a href="https://worldstreet-ds.vercel.app" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-fg">Joshua Miller</a></li>
          {LEGAL.map((l) => <li key={l.href}><Link to={l.href} className={LINK}>{l.label}</Link></li>)}
        </ul>
      </div>
    </footer>
  );
}
