import { rules } from "@ws/config/marketplace-rules";
import type { Category } from "@ws/lib/data/types";
import { t } from '@/shared/i18n';

const HELD = t("Pay through WorldStore and your money is held until you get what you ordered.");

export const ESCROW = {
  tagline: `${t("Buy and sell near you.")} ${HELD}`,
  held: HELD,
  claim:
    t("Agree a deal, then pay the seller's payment request through WorldStore: we hold your money until you confirm the item arrived as described, or the inspection window ends without a problem report."),
  noEscrow: t("No escrow for this category. Inspect in person before you pay, and never pay a deposit to hold a viewing."),
  strip: t("We hold your payment while you check the item, then pay the seller."),
  noReturns: t("No returns, but escrow still covers an item that isn't as described."),
  payout: t("Sellers are paid after delivery is confirmed, usually within 24 hours."),
  protectionTitle: t("Shop with confidence"),
  afterRelease: t("Something wrong after that? Report it within {days} days of delivery; fakes and safety problems, within {safety} days.", { days: rules.protection.anyIssueDays, safety: rules.protection.counterfeitSafetyDays }),
  offPlatform: t("Paying the seller directly (transfer, cash before you see the item) isn't covered. Only payments made through a WorldStore payment request are covered."),
  learnMoreHref: "/help/escrow",
  orderHeld: "Your payment is held safely while the item is delivered and checked.",
  orderInTransit: "Your protected payment stays held until you receive and confirm the item.",
  orderFrozen: "The affected payment is under review and cannot be released while the case is open.",
  orderReleased: "The payment has been released to the seller. Buyer protection still applies for eligible problems.",
  orderRefunded: "The protected payment was refunded to you.",
  orderRefundFailed: "The refund could not reach the original payment method. The protected amount is still available for recovery.",
  orderRefunding: "Your refund was approved and is being sent to the selected destination.",
  orderPaymentPending: "We're confirming your payment. Your money isn't lost; we'll update this order when the provider responds.",
  orderClosed: "No protected payment is being held for this order.",
} as const;

export function confirmReleaseCopy(total: string) {
  return `Release ${total} to the seller. You can still report a hidden defect within ${rules.protection.anyIssueDays} days, but you'll need to ask support for a refund from the seller.`;
}

export function inspectionLine(hours: number, what: string) {
  return t("{what} paid for through WorldStore get {hours} hours to check before the seller is paid.", { what, hours });
}

export function escrowLine(category: Pick<Category, "kind">) {
  return category.kind === "goods" ? ESCROW.claim : ESCROW.noEscrow;
}
