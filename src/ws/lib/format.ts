import { locale, t, tn } from '@/shared/i18n';

const grouped = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
const oneDecimal = new Intl.NumberFormat(locale, { maximumFractionDigits: 1, minimumFractionDigits: 1 });

export function formatCount(n: number) {
  return grouped.format(n);
}

export function plural(n: number, one: string, many = `${one}s`) {
  return `${formatCount(n)} ${n === 1 ? one : many}`;
}

export function formatDistance(km: number) {
  if (km < 1) return t("Under 1 km");
  const tenths = Math.round(km * 10) / 10;
  if (tenths < 10) return `${oneDecimal.format(tenths)} km`;
  return `${formatCount(Math.round(km))} km`;
}

type Ago = { short: string; long: string };

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

export function timeAgo(iso: string, now: number = Date.now()): Ago {
  const age = Math.max(0, now - Date.parse(iso));
  const unit = (n: number, one: string, other: string): Ago => {
    const text = tn(n, one, other);
    return { short: text, long: text };
  };
  if (age < HOUR) return { short: t("Just now"), long: t("just now") };
  if (age < DAY) return unit(Math.floor(age / HOUR), "{n} hour ago", "{n} hours ago");
  if (age < 7 * DAY) return unit(Math.floor(age / DAY), "{n} day ago", "{n} days ago");
  if (age < 30 * DAY) return unit(Math.floor(age / (7 * DAY)), "{n} week ago", "{n} weeks ago");
  return unit(Math.floor(age / (30 * DAY)), "{n} month ago", "{n} months ago");
}

export function timeLeft(endsAt: string, now: number = Date.now()): string | null {
  const left = Date.parse(endsAt) - now;
  if (left <= 0) return null;
  const d = Math.floor(left / DAY);
  const h = Math.floor((left % DAY) / HOUR);
  const m = Math.max(1, Math.floor((left % HOUR) / MINUTE));
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

export function formatDayRange([min, max]: readonly [number, number]) {
  return min === max ? tn(min, "{n} day", "{n} days") : t("{min}–{max} days", { min: formatCount(min), max: formatCount(max) });
}

export function slugify(title: string) {
  return title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\p{Letter}\p{Number}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/, "");
}
