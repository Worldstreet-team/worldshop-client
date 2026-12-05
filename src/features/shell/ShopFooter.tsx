import { ChevronDownIcon } from '@worldstreet/icons';
import { Link } from 'react-router-dom';
import { ESCROW } from '@ws/lib/copy/escrow';
import { Logo } from './Logo';

/* Four columns on desktop; on phones each is a <details>, one open at a time. */

const COLUMNS = [
  {
    title: 'Buy',
    links: [
      { label: 'All categories', href: '/categories' },
      { label: 'Deals', href: '/search?sort=discount' },
      { label: 'Saved', href: '/saved' },
      { label: 'How escrow works', href: ESCROW.learnMoreHref },
    ],
  },
  {
    title: 'Sell',
    links: [
      { label: 'Start selling', href: '/vendor' },
      { label: 'Create a listing', href: '/sell/new' },
      { label: 'Seller Hub', href: '/vendor' },
      { label: 'Selling fees', href: '/help/fees' },
    ],
  },
  {
    title: 'Help & safety',
    links: [
      { label: 'Help centre', href: '/help' },
      { label: 'Buyer protection', href: '/help/buyer-protection' },
      { label: 'Safety tips', href: '/help/safety' },
    ],
  },
  {
    title: 'About',
    links: [
      { label: 'About WorldStore', href: '/help/about' },
      { label: 'Top rated sellers', href: '/help/top-rated-sellers' },
      { label: 'Prohibited items', href: '/help/prohibited-items' },
    ],
  },
];

const LEGAL = [
  { label: 'Privacy', href: '/help/privacy' },
  { label: 'Terms', href: '/help/terms' },
  { label: 'Cookies', href: '/help/cookies' },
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
        <nav aria-label="Footer" className="hidden grid-cols-4 gap-x-stack-xl md:grid">
          {COLUMNS.map((col) => (
            <div key={col.title} className="flex flex-col gap-stack-md">
              <h2 className="type-label font-semibold">{col.title}</h2>
              <Links links={col.links} />
            </div>
          ))}
        </nav>
        <nav aria-label="Footer" className="flex flex-col md:hidden">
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
        <p className="type-caption text-fg-muted">© {new Date().getFullYear()} WorldStore. Prices in naira (₦).</p>
        <ul className="flex flex-wrap gap-x-stack-md gap-y-stack-xs">
          {LEGAL.map((l) => <li key={l.href}><Link to={l.href} className={LINK}>{l.label}</Link></li>)}
          {/* required by the design system's licence */}
          <li><a href="https://worldstreet-ds.vercel.app" className={LINK}>WorldStreet design system</a></li>
        </ul>
      </div>
    </footer>
  );
}
