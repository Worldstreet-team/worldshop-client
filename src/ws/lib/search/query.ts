import type { ListingWithSeller } from "@ws/lib/data/types";
import { SYNONYMS, normalise, wordMatches, words } from "./words";

const STOP_WORDS = new Set([
  "a", "an", "and", "any", "for", "i", "in", "is", "me", "my", "near", "of", "on", "or", "some", "the", "to", "want", "with",
]);

const PROHIBITED = new Set(["gun", "guns", "pistol", "rifle", "ammunition", "ammo", "cocaine", "heroin", "tramadol", "codeine"]);

export type ParsedQuery =
  | { kind: "browse"; raw: string }
  | { kind: "text"; raw: string; tokens: string[] }
  | { kind: "listing-id"; raw: string; id: string }
  | { kind: "prohibited"; raw: string };

export function parseQuery(input: string | undefined): ParsedQuery {
  const raw = (input ?? "").trim().slice(0, 200);
  const id = /^\d{6}$/.exec(raw)?.[0] ?? /\/listing\/(\d{6})(?:-|$|\?|\/)/.exec(raw)?.[1];
  if (id) return { kind: "listing-id", raw, id };

  const all = words(raw);
  if (all.some((w) => PROHIBITED.has(w))) return { kind: "prohibited", raw };
  const tokens = all.filter((w) => !STOP_WORDS.has(w)).flatMap((w) => words(SYNONYMS[w] ?? w));
  return tokens.length === 0 ? { kind: "browse", raw } : { kind: "text", raw, tokens: [...new Set(tokens)] };
}

const FIELDS = [
  { weight: 1, get: (l: ListingWithSeller) => l.title },
  { weight: 0.6, get: (l: ListingWithSeller) => `${l.category.name} ${l.section ?? ""}` },
  { weight: 0.5, get: (l: ListingWithSeller) => l.attributes.map((a) => a.value).join(" ") },
];

export function matchListings(listings: readonly ListingWithSeller[], tokens: readonly string[], raw = ""): Map<string, number> {
  const phrase = normalise(raw.trim());
  const result = new Map<string, number>();
  for (const l of listings) {
    const fields = FIELDS.map((f) => ({ weight: f.weight, words: words(f.get(l)) }));
    let total = 0;
    let all = true;
    for (const t of tokens) {
      const hit = (w: string) => wordMatches(w, t);
      const best = Math.max(0, ...fields.filter((f) => f.words.some(hit)).map((f) => f.weight));
      if (best === 0) {
        all = false;
        break;
      }
      total += best;
    }
    if (!all) continue;
    const bonus = phrase.length > 2 && normalise(l.title).includes(phrase) ? 0.1 : 0;
    result.set(l.id, Math.min(1, total / tokens.length + bonus));
  }
  return result;
}
