import type { Condition } from "@ws/lib/data/types";
import { t } from '@/shared/i18n';

/** eBay's condition names in the DS's sentence case: one source for chips and filters. */
export const CONDITION_LABELS: Record<Condition, string> = {
  new: t("Brand new"),
  like_new: t("Like new"),
  refurbished: t("Refurbished"),
  used: t("Pre-owned"),
  for_parts: t("For parts or not working"),
};

/** Empty when the seller gave no condition (the live API allows that). */
export function conditionLabel(condition: Condition | undefined) {
  return condition ? CONDITION_LABELS[condition] : "";
}
