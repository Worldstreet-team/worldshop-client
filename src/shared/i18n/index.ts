export const LANGUAGES = { en: 'English', fr: 'Français', es: 'Español', pt: 'Português', ar: 'العربية' } as const;
export type Language = keyof typeof LANGUAGES;

export const CURRENCIES = ['NGN', 'USD', 'EUR', 'GBP', 'CAD', 'GHS', 'KES', 'ZAR', 'XOF', 'EGP', 'AED', 'BRL'] as const;
export type Currency = (typeof CURRENCIES)[number];

type Plural = Partial<Record<Intl.LDMLPluralRule, string>>;
export type Dictionary = Record<string, string | Plural>;

const LANGUAGE_KEY = 'ws-language';
const CURRENCY_KEY = 'ws-currency';
const RATES_KEY = 'ws-rates';
const RATES_MAX_AGE = 7 * 24 * 60 * 60_000;
const RATES_WAIT = 1500;
const RATES_TIMEOUT = 8000;

type Rates = Record<string, number>;

const LOADERS: Record<Exclude<Language, 'en'>, () => Promise<{ default: Dictionary }>> = {
  fr: () => import('./locales/fr'),
  es: () => import('./locales/es'),
  pt: () => import('./locales/pt'),
  ar: () => import('./locales/ar'),
};

export let language: Language = 'en';
export const DEFAULT_CURRENCY: Currency = 'USD';
export const LISTING_CURRENCY: Currency = 'NGN';

export let currency: Currency = DEFAULT_CURRENCY;
export let locale = 'en-NG';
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

const rateFrom = (rates: Rates, to: Currency) =>
  rates.NGN > 0 && rates[to] > 0 ? rates[to] / rates.NGN : null;

function savedRates(): Rates | null {
  try {
    const saved = JSON.parse(read(RATES_KEY) ?? 'null') as { at?: unknown; rates?: unknown } | null;
    if (!saved || typeof saved.at !== 'number' || typeof saved.rates !== 'object' || saved.rates === null) return null;
    return Date.now() - saved.at < RATES_MAX_AGE ? (saved.rates as Rates) : null;
  } catch {
    return null;
  }
}

async function fetchRates(): Promise<Rates> {
  const base = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';
  const res = await fetch(`${base}/fx/usd`, { signal: AbortSignal.timeout(RATES_TIMEOUT) });
  const { data } = (await res.json()) as { data: { rates: Rates } };
  if (!(data.rates.NGN > 0)) throw new Error('No naira rate');
  try {
    localStorage.setItem(RATES_KEY, JSON.stringify({ at: Date.now(), rates: data.rates }));
  } catch {
    return data.rates;
  }
  return data.rates;
}

async function loadRate(to: Currency) {
  const fresh = fetchRates().catch(() => null);
  const saved = savedRates();
  const known = saved && rateFrom(saved, to);
  if (known) return known;
  const rates = await Promise.race([fresh, new Promise<null>((resolve) => setTimeout(resolve, RATES_WAIT, null))]);
  return rates && rateFrom(rates, to);
}

export async function loadPreferences() {
  const wanted = read(LANGUAGE_KEY) ?? navigator.language.slice(0, 2);
  language = wanted in LANGUAGES ? (wanted as Language) : 'en';
  locale = language === 'en' ? 'en-NG' : language === 'ar' ? 'ar-u-nu-latn' : language;
  const money = read(CURRENCY_KEY);
  currency = CURRENCIES.find((c) => c === money) ?? DEFAULT_CURRENCY;

  document.documentElement.lang = language;
  document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';

  await Promise.all([
    language === 'en' ? null : LOADERS[language]().then((m) => { dictionary = m.default; }).catch(() => {}),
    currency === LISTING_CURRENCY ? null : loadRate(currency).then((rate) => { nairaRate = rate; }).catch(() => {}),
  ]);
  if (nairaRate === null) currency = LISTING_CURRENCY;
}

const fill = (text: string, vars?: Record<string, string | number>) =>
  vars ? text.replace(/\{(\w+)\}/g, (whole, name: string) => String(vars[name] ?? whole)) : text;

export function t(text: string, vars?: Record<string, string | number>): string {
  const found = dictionary[text];
  return fill(typeof found === 'string' ? found : text, vars);
}

export function tn(n: number, one: string, other: string, vars?: Record<string, string | number>): string {
  const forms = dictionary[other];
  const text = typeof forms === 'object'
    ? forms[new Intl.PluralRules(language).select(n)] ?? forms.other ?? other
    : n === 1 ? one : other;
  return fill(text, { n: n.toLocaleString(locale), ...vars });
}
