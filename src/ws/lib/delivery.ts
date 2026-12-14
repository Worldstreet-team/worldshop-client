import { rules } from "@ws/config/marketplace-rules";
import type { DeliveryOption } from "@ws/lib/data/types";
import type { Kobo } from "@ws/lib/money";
import { language, locale } from '@/shared/i18n';

type Base = { pickup: boolean };
export type DeliverySummary =
  | (Base & { kind: "free"; option: DeliveryOption })
  | (Base & { kind: "paid"; option: DeliveryOption; fee_minor: Kobo })
  | (Base & { kind: "station"; option: DeliveryOption; fee_minor: Kobo })
  | { kind: "pickup" }
  | { kind: "none" }
  | { kind: "arranged" };

const cheapest = (options: DeliveryOption[]) => options.reduce((best, o) => (o.fee_minor < best.fee_minor ? o : best));

export function summariseDelivery(options: readonly DeliveryOption[], sameCity?: boolean): DeliverySummary {
  if (options.length === 0) return { kind: "arranged" };
  const reachable = options.filter((o) => o.coverage === "nationwide" || sameCity !== false);
  const door = reachable.filter((o) => o.method === "rider" || o.method === "courier");
  const stations = reachable.filter((o) => o.method === "pickup_station");
  const pickup = sameCity !== false && options.some((o) => o.method === "meet_up");

  if (door.length > 0) {
    const best = cheapest(door);
    return best.fee_minor === 0 ? { kind: "free", option: best, pickup } : { kind: "paid", option: best, fee_minor: best.fee_minor, pickup };
  }
  if (stations.length > 0) {
    const best = cheapest(stations);
    return { kind: "station", option: best, fee_minor: best.fee_minor, pickup };
  }
  if (options.some((o) => o.method === "meet_up")) return { kind: "pickup" };
  return { kind: "none" };
}

export function deliveryFee(summary: DeliverySummary): Kobo | null {
  if (summary.kind === "free") return summary.option.fee_minor;
  if (summary.kind === "paid" || summary.kind === "station") return summary.fee_minor;
  return null;
}

export function deliveryEstimate(option: DeliveryOption): readonly [number, number] {
  return [option.eta_days[0] + rules.delivery.typicalHandlingDays, option.eta_days[1] + rules.orders.handlingDays];
}

const LAGOS_OFFSET_MS = 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export function addBusinessDays(from: number, n: number): Date {
  const d = new Date(from + LAGOS_OFFSET_MS);
  let day = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  for (let left = n; left > 0; ) {
    day += DAY_MS;
    const wd = new Date(day).getUTCDay();
    if (wd !== 0 && wd !== 6) left--;
  }
  return new Date(day);
}

export function arrivalRange(option: DeliveryOption, now: number): readonly [Date, Date] {
  const [min, max] = deliveryEstimate(option);
  return [addBusinessDays(now, min), addBusinessDays(now, max)];
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const word = (d: Date, part: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { ...part, timeZone: "UTC" }).format(d);
const day = (d: Date) => `${language === "en" ? WEEKDAYS[d.getUTCDay()] : word(d, { weekday: "short" })} ${d.getUTCDate()}`;
const dayMonth = (d: Date) => `${day(d)} ${language === "en" ? MONTHS[d.getUTCMonth()] : word(d, { month: "short" })}`;

export function formatDateRange([a, b]: readonly [Date, Date]) {
  if (a.getTime() === b.getTime()) return dayMonth(a);
  const sameMonth = a.getUTCMonth() === b.getUTCMonth();
  return `${sameMonth ? day(a) : dayMonth(a)} – ${dayMonth(b)}`;
}
