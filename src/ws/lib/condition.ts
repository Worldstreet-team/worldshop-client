import type { Condition } from "@ws/lib/data/types";
import { t } from '@/shared/i18n';

export const CONDITION_LABELS: Record<Condition, string> = {
  new: t("Brand new"),
  like_new: t("Like new"),
  refurbished: t("Refurbished"),
  used: t("Pre-owned"),
  for_parts: t("For parts or not working"),
};

export function conditionLabel(condition: Condition | undefined) {
  return condition ? CONDITION_LABELS[condition] : "";
}
