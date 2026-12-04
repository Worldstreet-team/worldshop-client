import type { Listing } from "@ws/lib/data/types";
import { toMinor } from "@ws/lib/money";

export type Role = "buyer" | "seller";
export type Message = { id: string; role: Role; body: string; at: number; read: boolean };
export type Thread = { id: string; seller_id: string; messages: Message[] };
export type Context = { listing: Pick<Listing, "id" | "seller_id" | "price_minor" | "qty" | "status" | "category_id"> };

/** NaN for anything that is not money, so validation happens in one place. */
export function inputMinor(value: string) {
  try { return toMinor(Number(value)); } catch { return NaN; }
}
export function unsafeMessage(body: string) { return /(?:https?:\/\/|www\.|(?:\+?\d[\s()-]*){10,}|pay\s+me\s+directly|whats\s?app|bank\s+account)/i.test(body); }
