import { kobo, sumMinor, type Kobo } from "@ws/lib/money";

export type TotalInput = {
  item_minor: Kobo;
  qty?: number;
  delivery_minor: Kobo;
  fees_minor?: Kobo;
  discount_minor?: Kobo;
};

export function buyerTotal({ item_minor, qty = 1, delivery_minor, fees_minor = kobo(0), discount_minor = kobo(0) }: TotalInput): Kobo {
  if (!Number.isInteger(qty) || qty < 1) throw new RangeError(`Quantity must be a whole number ≥ 1, got ${qty}`);
  const total = sumMinor(kobo(item_minor * qty), delivery_minor, fees_minor, kobo(-discount_minor));
  return total < 0 ? kobo(0) : total;
}
