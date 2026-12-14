import { ArrowRightIcon, ChevronDownIcon, HeadsetIcon, ShieldCheckIcon, StoreIcon } from '@worldstreet/icons';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { t } from '@/shared/i18n';
import type { NavCategory } from '@ws/features/shell/categories';
import { CurrencyControl, LanguageControl } from './header/LocaleControls';
import { Logo } from './Logo';
import { SOCIAL_LINKS } from './socialLinks';

type FooterLink = { label: string; href: string };
type Column = { title: string; links: FooterLink[] };

const CATEGORIES_SHOWN = 6;

const columns = (categories: readonly NavCategory[]): Column[] => [
  {
    title: t('About WorldStore'),
    links: [
      { label: t('About us'), href: '/help/about' },
      { label: t('Sellers'), href: '/stores' },
      { label: t('Malls'), href: '/malls' },
      { label: t('Contact us'), href: '/help/contact' },
    ],
  },
  {
    title: t('Explore categories'),
    links: [
      ...categories.slice(0, CATEGORIES_SHOWN).map((c) => ({ label: c.name, href: `/search?cat=${c.id}` })),
      { label: t('All categories'), href: '/categories' },
    ],
  },
  {
    title: t('Browse listings'),
    links: [
      { label: t('Featured listings'), href: '/search?show=featured' },
      { label: t('New arrivals'), href: '/search?sort=newest' },
      { label: t('Near you'), href: '/search?sort=nearest' },
      { label: t('Trending'), href: '/search?sort=popular' },
      { label: t('Best offers'), href: '/search?sort=discount&show=deal' },
      { label: t('Top rated'), href: '/search?sort=rating&show=reviewed' },
      { label: t('International'), href: '/search?show=international' },
    ],
  },
  {
    title: t('Sell on WorldStore'),
    links: [
      { label: t('Start selling'), href: '/vendor' },
      { label: t('Create a listing'), href: '/sell/new' },
      { label: t('Seller Hub'), href: '/vendor' },
      { label: t('Open a shop'), href: '/vendor/register' },
    ],
  },
  {
    title: t('Seller resources'),
    links: [
      { label: t('How selling works'), href: '/help/selling' },
      { label: t('Selling fees'), href: '/help/fees' },
      { label: t('Getting verified'), href: '/help/verification' },
      { label: t('Top rated sellers'), href: '/help/top-rated-sellers' },
      { label: t('Prohibited items'), href: '/help/prohibited-items' },
    ],
  },
  {
    title: t('Help & support'),
    links: [
      { label: t('Help centre'), href: '/help' },
      { label: t('Safety tips'), href: '/help/safety' },
      { label: t('Buyer protection'), href: '/help/buyer-protection' },
      { label: t('How escrow works'), href: '/help/escrow' },
      { label: t('Contact us'), href: '/help/contact' },
    ],
  },
];

const LEGAL: FooterLink[] = [
  { label: t('Privacy Policy'), href: '/help/privacy' },
  { label: t('Terms and Conditions'), href: '/help/terms' },
  { label: t('Cookies'), href: '/help/cookies' },
];

const LINK = 'type-body-sm text-fg-secondary transition-colors duration-fast hover:text-fg hover:underline motion-reduce:transition-none';

function Links({ links }: { links: FooterLink[] }) {
  return (
    <ul className="flex flex-col gap-stack-sm">
      {links.map((l) => <li key={l.label}><Link to={l.href} className={LINK}>{l.label}</Link></li>)}
    </ul>
  );
}

const ASSURANCES = [
  { icon: ShieldCheckIcon, title: t('Safety and buyer protection'), text: t('How to deal safely, and what is covered.'), href: '/help/buyer-protection' },
  { icon: HeadsetIcon, title: t('Contact us'), text: t('Questions about a listing or a seller? We can help.'), href: '/help/contact' },
  { icon: StoreIcon, title: t('Sell on WorldStore'), text: t('List a product or service and reach buyers worldwide.'), href: '/sell/new' },
];

export function ShopFooter({ categories = [] }: { categories?: readonly NavCategory[] }) {
  const cols = columns(categories);
  return (
    <footer id="footer" tabIndex={-1} className="mt-section bg-surface-default">
      <div className="mx-auto flex w-full max-w-page flex-col gap-stack-xl px-gutter py-section">
        <ul className="grid gap-stack-grid md:grid-cols-3">
          {ASSURANCES.map(({ icon: Icon, title, text, href }) => (
            <li key={title}>
              <Link to={href} className="group flex h-full items-center gap-stack-sm rounded-card bg-surface-hover p-card-sm transition-colors duration-fast hover:bg-surface-strong motion-reduce:transition-none">
                <Icon aria-hidden className="size-icon-lg shrink-0 icon-gold" />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="type-label text-fg">{title}</span>
                  <span className="type-caption text-fg-muted">{text}</span>
                </span>
                <ArrowRightIcon aria-hidden className="size-glyph-sm shrink-0 text-fg-muted transition-transform duration-fast group-hover:translate-x-1 motion-reduce:transition-none rtl:-scale-x-100" />
              </Link>
            </li>
          ))}
        </ul>

        <nav aria-label={t('Footer')} className="hidden gap-x-stack-lg gap-y-stack-xl md:grid md:grid-cols-3 lg:grid-cols-6">
          {cols.map((col) => (
            <div key={col.title} className="flex flex-col gap-stack-md">
              <h2 className="type-label font-semibold">{col.title}</h2>
              <Links links={col.links} />
            </div>
          ))}
        </nav>
        <nav aria-label={t('Footer')} className="flex flex-col md:hidden">
          {cols.map((col) => (
            <details key={col.title} name="footer" className="group">
              <summary className="flex min-h-control-lg cursor-pointer list-none items-center justify-between type-label font-semibold">
                {col.title}
                <ChevronDownIcon aria-hidden className="size-icon-sm group-open:rotate-180" />
              </summary>
              <div className="pb-stack-md"><Links links={col.links} /></div>
            </details>
          ))}
        </nav>

        <div className="flex flex-col gap-stack-md lg:flex-row lg:items-center lg:justify-between">
          <div className="flex max-w-md flex-col items-start gap-stack-sm">
            <Logo />
            <p className="type-body-sm text-fg-muted">{t('Buy, sell and discover products from anywhere in the world. Find a listing, then deal directly with the seller.')}</p>
          </div>
          <div className="flex flex-wrap items-center gap-stack-sm">
            {SOCIAL_LINKS.length > 0 && (
              <ul aria-label={t('WorldStore on social media')} className="flex items-center gap-1">
                {SOCIAL_LINKS.map(({ label, href, icon: Icon }) => (
                  <li key={label}>
                    <Button asChild variant="secondary" size="icon">
                      <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label}>
                        <Icon aria-hidden />
                      </a>
                    </Button>
                  </li>
                ))}
              </ul>
            )}
            <LanguageControl trigger="pill" />
            <CurrencyControl trigger="pill" />
          </div>
        </div>

        <div className="flex flex-col gap-stack-sm md:flex-row md:items-center md:justify-between">
          <p className="type-caption text-fg-muted">© {new Date().getFullYear()} WorldStore. {t('Sellers price in naira. Other currencies are estimates at today’s rate.')}</p>
          <ul className="flex flex-wrap gap-x-stack-md gap-y-stack-xs">
            {LEGAL.map((l) => <li key={l.href}><Link to={l.href} className={LINK}>{l.label}</Link></li>)}
          </ul>
        </div>
      </div>
    </footer>
  );
}
