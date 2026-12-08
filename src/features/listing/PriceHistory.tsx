import { rules } from "@ws/config/marketplace-rules";
import type { ListingRevision } from "@ws/lib/data/types";
import { formatPrice, kobo } from "@ws/lib/money";
import { priceSeries } from "./price";
import { locale, t, tn } from '@/shared/i18n';

/*
 * PriceHistorySparkline (spec §320): the price over the last 30 days, drawn from the
 * public revision log (R-112), so a crossed-out "was" price can be checked against what
 * the item actually cost. Nothing renders when the price hasn't changed in the window.
 */

const day = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", timeZone: rules.time.zone });

export function PriceHistory({ price_minor, created_at, revisions, now }: { price_minor: number; created_at: string; revisions?: readonly ListingRevision[]; now: number }) {
  const points = priceSeries(price_minor, created_at, revisions, now);
  if (!points) return null;
  const prices = points.map(([, p]) => p);
  const [lo, hi] = [Math.min(...prices), Math.max(...prices)];
  const [t0, t1] = [points[0][0], points.at(-1)![0]];
  const x = (t: number) => 2 + (t - t0) / Math.max(1, t1 - t0) * 116;
  const y = (p: number) => hi === lo ? 16 : 28 - (p - lo) / (hi - lo) * 24;
  const path = points.map(([t, p], i) => i ? `H${x(t).toFixed(1)}V${y(p).toFixed(1)}` : `M${x(t).toFixed(1)} ${y(p).toFixed(1)}`).join("");
  const last = points.at(-2)!;
  const changed = points.length - 2;
  return (
    <div className="flex items-center gap-stack-sm pt-stack-xs">
      <svg viewBox="0 0 120 32" aria-hidden="true" focusable="false" className="h-8 w-28 shrink-0 fill-none stroke-fg-muted stroke-2">
        <path d={path} />
      </svg>
      <p className="type-caption text-fg-muted">
        <strong className="block text-fg">{t("Price history, {days} days", { days: rules.priceHistory.days })}</strong>
        {changed === 1 ? t(last[1] < points[0][1] ? "Lowered from {price} on {date}" : "Raised from {price} on {date}", { price: formatPrice(kobo(points[0][1])), date: day.format(last[0]) }) : tn(changed, "{n} change", "{n} changes")} · {t("lowest {price}", { price: formatPrice(kobo(lo)) })}
      </p>
    </div>
  );
}
