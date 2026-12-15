import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const HOST = 'https://shop.worldstreetgold.com';
const DEFAULT_DESCRIPTION =
  'Buy and sell phones, fashion, vehicles, home goods and more across Nigeria. Browse local stores, compare prices and chat with sellers directly on WorldStore.';

const DESCRIPTIONS: Record<string, string> = {
  search: 'Search listings from sellers across Nigeria. Filter by category, price, distance and condition on WorldStore.',
  categories: 'Every WorldStore department in one place: electronics, fashion, home, food and more.',
  stores: 'Browse seller stores on WorldStore, see their ratings and chat with them directly.',
  malls: 'Visit WorldStore malls: groups of stores under one roof, with their products in one place.',
  help: 'Help with buying and selling on WorldStore: offers, safety and your account.',
  terms: 'The terms for buying and selling on WorldStore, a marketplace where buyers and sellers deal directly.',
  privacy: 'How WorldStore collects, uses and protects your personal data.',
  'safety-tips': 'How to buy and sell safely on WorldStore: meeting sellers, checking items and paying the seller directly.',
  cookies: 'The cookies and browser storage WorldStore uses, what each is for, and how to manage them.',
};

function setMeta(selector: string, content: string) {
  document.querySelector<HTMLMetaElement>(selector)?.setAttribute('content', content);
}

export function useCanonical() {
  const { pathname } = useLocation();

  useEffect(() => {
    let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'canonical';
      document.head.appendChild(link);
    }
    link.href = `${HOST}${pathname}`;
    setMeta('meta[property="og:url"]', `${HOST}${pathname}`);

    const description = DESCRIPTIONS[pathname.split('/')[1]] ?? DEFAULT_DESCRIPTION;
    setMeta('meta[name="description"]', description);
    setMeta('meta[property="og:description"]', description);
    setMeta('meta[name="twitter:description"]', description);
  }, [pathname]);
}
