import { rules } from "@ws/config/marketplace-rules";
import type { Category, Condition, DeliveryMethod } from "@ws/lib/data/types";
import { t } from '@/shared/i18n';

/*
 * Listing page copy that isn't an escrow claim (those live in ./escrow): condition
 * definitions, delivery method names, returns, payment methods, safety tips and the
 * report reasons. Plain sentences, sentence case, numbers from config.
 */

/** eBay-style definitions for the condition popover (spec §7 ConditionInfo). */
export const CONDITION_DEFINITIONS: Record<Condition, string> = {
  new: t("Unused and unopened, in the original packaging, with every accessory it came with."),
  like_new: t("Opened but barely used. No visible marks, works perfectly, may not have the original box."),
  refurbished: t("Repaired or restored to full working order by the seller or a technician. May show light marks."),
  used: t("Used before and works as it should. Expect some signs of wear; the description and photos show them."),
  for_parts: t("Doesn't fully work. Sold for repair or spare parts, as described."),
};

export const DELIVERY_METHOD_LABELS: Record<DeliveryMethod, string> = {
  rider: t("Rider delivery"),
  courier: t("Courier delivery"),
  pickup_station: t("Pickup station"),
  meet_up: t("Meet-up / local pickup"),
};

/** Returns policy as the buyer reads it (flows B3 step 3, S2 step 6). */
export function returnsCopy(days: number | null) {
  if (days === null) {
    return {
      title: t("No returns"),
      lines: [t("The seller doesn't take returns for a change of mind."), t("If the item isn't as described, report it: that's covered whatever the return policy.")],
    };
  }
  return {
    title: t("{days}-day returns", { days }),
    lines: [
      t("Return it within {days} days of delivery.", { days }),
      t("Faulty or not as described: the seller pays return delivery."),
      t("Change of mind: you pay return delivery, and the item must come back unused, with everything it came with."),
    ],
  };
}

/** flows B9: ways to pay a seller's payment request (P2P: no checkout). Pay on delivery stays behind its flag (K5). */
export const PAYMENT_METHODS = [
  { id: "card", label: t("Card"), detail: t("Verve, Mastercard, Visa") },
  { id: "transfer", label: t("Bank transfer"), detail: t("To a one-time account number") },
  { id: "ussd", label: t("USSD"), detail: t("From any phone, no data needed") },
  { id: "wallet", label: t("WorldStore wallet"), detail: t("Your balance") },
] as const;

/** flows B3 step 9 and the vehicle/property alternate: what to do, in order. */
export function safetyTips(kind: Category["kind"]): readonly string[] {
  const pay = t("Pay only the seller's payment request, through WorldStore. Never pay a deposit to hold an item or a viewing.");
  if (kind === "goods") {
    return [
      pay,
      t("For meet-ups, choose a busy public place in daylight, and bring someone if you can."),
      t("Check the item before you confirm delivery: confirming pays the seller."),
      t("Keep the chat on WorldStore, so there's a record if something goes wrong."),
    ];
  }
  return [
    t("There's no escrow here: don't pay anything until you've inspected in person."),
    kind === "vehicle"
      ? t("Inspect in daylight with a mechanic, and check the papers match the vehicle (chassis number, customs, registration).")
      : t("View in person, meet the owner or their agent, and check the documents before you sign or pay."),
    t("Meet in a busy public place, and bring someone with you."),
    t("Keep the chat on WorldStore, so there's a record if something goes wrong."),
  ];
}

/** ReportListingModal reasons (moderation queue codes, flows §632 and EC-034). */
export const REPORT_REASONS = [
  { id: "prohibited", label: t("Prohibited or illegal item") },
  { id: "counterfeit", label: t("Fake or counterfeit") },
  { id: "scam", label: t("Looks like a scam"), hint: t("Asks for payment outside WorldStore, a deposit, or personal details") },
  { id: "misleading", label: t("Wrong price, photos or description") },
  { id: "wrong_category", label: t("Wrong category") },
  { id: "offensive", label: t("Offensive content") },
  { id: "other", label: t("Something else") },
] as const;

export type ReportReason = (typeof REPORT_REASONS)[number]["id"];

export const REPORT_THANKS = t("Thanks. Our team reviews reports within {hours} hours. We don’t tell the seller who reported.", { hours: rules.moderation.reportReviewHours });

/** Listing pages that can't be bought (R-021, R-032, R-121). */
export const UNAVAILABLE = {
  sold: { title: t("This item has sold"), body: t("The seller has none left. Similar items are below.") },
  ended: { title: t("This listing has ended"), body: t("The seller ended it before it sold. Similar items are below.") },
  paused: { title: t("Out of stock right now"), body: t("The seller has paused this listing until they restock. Save it to find it again.") },
  reserved: {
    title: t("Offer pending"),
    body: t("The seller accepted another buyer's offer and they're paying now. If that sale doesn't complete, it goes back on sale."),
  },
} as const;
