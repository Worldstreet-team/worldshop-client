import { rules } from "@ws/config/marketplace-rules";
import type { Listing } from "@ws/lib/data/types";
import { t, tn } from '@/shared/i18n';

type Signal = { text: string; urgent?: boolean };

export function socialSignals(
  listing: Pick<Listing, "qty" | "sold_count" | "watchers">,
  { showWatchers = false, max = 2 }: { showWatchers?: boolean; max?: number } = {},
): Signal[] {
  const signals: Signal[] = [];
  const sold = listing.sold_count ?? 0;
  if (sold > 0 && listing.qty === 1) signals.push({ text: t("Last one"), urgent: true });
  else if (sold > 0 && listing.qty > 1 && listing.qty <= 3) signals.push({ text: t("Almost gone"), urgent: true });
  if (sold > 0) signals.push({ text: tn(sold, "{n} sold", "{n} sold") });
  if (showWatchers && (listing.watchers ?? 0) > rules.demand.watchersThreshold) signals.push({ text: tn(listing.watchers!, "{n} watcher", "{n} watchers") });
  return signals.slice(0, max);
}
