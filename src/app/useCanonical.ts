import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const HOST = 'https://shop.worldstreetgold.com';
const DEFAULT_DESCRIPTION =
  'Buy and sell phones, fashion, vehicles, home goods and more across Nigeria. Browse local stores, compare prices and chat with sellers directly on WorldStore.';

/* A description per public section, keyed by the first path segment. Pages that are not listed
   (listings, shops, signed-in screens) keep the site-wide one. */
const DESCRIPTIONS: Record<string, string> = {
  search: 'Search listings from sellers across Nigeria. Filter by category, price, distance and condition on WorldStore.',
  categories: 'Every WorldStore department in one place: electronics, fashion, home, food and more.',
  stores: 'Browse seller stores on WorldStore, see their ratings and chat with them directly.',
  malls: 'Visit WorldStore malls: groups of stores under one roof, with their products in one place.',
  help: 'Help with buying and selling on WorldStore: escrow, offers, safety and your account.',
  terms: 'The terms for buying and selling on WorldStore.',
  privacy: 'How WorldStore collects, uses and protects your personal data.',
  'safety-tips': 'How to buy and sell safely on WorldStore: meeting sellers, checking items and paying through escrow.',
  cookies: 'The cookies WorldStore uses and how to manage them.',
};

function setMeta(selector: string, content: string) {
  document.querySelector<HTMLMetaElement>(selector)?.setAttribute('content', content);
}

/**
 * Points the page's canonical link (and og:url) at the current path, without its query,
 * and sets the section's description.
 * Browse keeps every filter in the query string, so without this a search
 * engine could index each filter combination as a separate copy of the page.
 * index.html carries a homepage default for crawlers that run no JavaScript.
 */
export function useCanonical() {
  const { pathname } = useLocation();

  useEffect(() => {
    let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'canonical';
      document.head.appendChild(link);
    }
    // always the live host, so a staging or preview copy never claims to be the original
    link.href = `${HOST}${pathname}`;
    setMeta('meta[property="og:url"]', `${HOST}${pathname}`);

    const description = DESCRIPTIONS[pathname.split('/')[1]] ?? DEFAULT_DESCRIPTION;
    setMeta('meta[name="description"]', description);
    setMeta('meta[property="og:description"]', description);
    setMeta('meta[name="twitter:description"]', description);
  }, [pathname]);
}
