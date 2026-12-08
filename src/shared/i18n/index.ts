/*
 * Language and display currency. Both are read once, before the app's modules load
 * (see main.tsx), and changing either reloads the page. That keeps t() a plain
 * function that works in page data, copy modules and components alike, with
 * nothing to subscribe to.
 *
 * English is the source: the English text is the key, and anything a locale has not
 * translated shows in English.
 */

export const LANGUAGES = { en: 'English', fr: 'Français', es: 'Español', pt: 'Português', ar: 'العربية' } as const;
export type Language = keyof typeof LANGUAGES;

export const CURRENCIES = ['NGN', 'USD', 'EUR', 'GBP', 'CAD', 'GHS', 'KES', 'ZAR', 'XOF', 'EGP', 'AED', 'BRL'] as const;
export type Currency = (typeof CURRENCIES)[number];

type Plural = Partial<Record<Intl.LDMLPluralRule, string>>;
export type Dictionary = Record<string, string | Plural>;

const LANGUAGE_KEY = 'ws-language';
const CURRENCY_KEY = 'ws-currency';

const LOADERS: Record<Exclude<Language, 'en'>, () => Promise<{ default: Dictionary }>> = {
  fr: () => import('./locales/fr'),
  es: () => import('./locales/es'),
  pt: () => import('./locales/pt'),
  ar: () => import('./locales/ar'),
};

export let language: Language = 'en';
export let currency: Currency = 'NGN';
/** For Intl. Latin digits in Arabic, so prices read the same as the seller wrote them. */
export let locale = 'en-NG';
/** Units of `currency` to one naira, or null while prices stay in naira. */
export let nairaRate: number | null = null;

let dictionary: Dictionary = {};

function read(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function savePreferences(next: { language: Language; currency: Currency }) {
  localStorage.setItem(LANGUAGE_KEY, next.language);
  localStorage.setItem(CURRENCY_KEY, next.currency);
  window.location.reload();
}

async function loadRate(to: Currency) {
  const base = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';
  const res = await fetch(`${base}/fx/usd`, { signal: AbortSignal.timeout(4000) });
  const { data } = (await res.json()) as { data: { rates: Record<string, number> } };
  return data.rates.NGN && data.rates[to] ? data.rates[to] / data.rates.NGN : null;
}

export async function loadPreferences() {
  const wanted = read(LANGUAGE_KEY) ?? navigator.language.slice(0, 2);
  language = wanted in LANGUAGES ? (wanted as Language) : 'en';
  locale = language === 'en' ? 'en-NG' : language === 'ar' ? 'ar-u-nu-latn' : language;
  const money = read(CURRENCY_KEY);
  currency = CURRENCIES.find((c) => c === money) ?? 'NGN';

  document.documentElement.lang = language;
  document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';

  // Neither may stop the app opening: it falls back to English and naira.
  await Promise.all([
    language === 'en' ? null : LOADERS[language]().then((m) => { dictionary = m.default; }).catch(() => {}),
    currency === 'NGN' ? null : loadRate(currency).then((rate) => { nairaRate = rate; }).catch(() => {}),
  ]);
}

const fill = (text: string, vars?: Record<string, string | number>) =>
  vars ? text.replace(/\{(\w+)\}/g, (whole, name: string) => String(vars[name] ?? whole)) : text;

export function t(text: string, vars?: Record<string, string | number>): string {
  const found = dictionary[text];
  return fill(typeof found === 'string' ? found : text, vars);
}

/** `{n}` is the count. The English plural is the key; Arabic has up to six forms. */
export function tn(n: number, one: string, other: string, vars?: Record<string, string | number>): string {
  const forms = dictionary[other];
  const text = typeof forms === 'object'
    ? forms[new Intl.PluralRules(language).select(n)] ?? forms.other ?? other
    : n === 1 ? one : other;
  return fill(text, { n: n.toLocaleString(locale), ...vars });
}
