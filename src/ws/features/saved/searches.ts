import { useSyncExternalStore } from "react";
import { rules } from "@ws/config/marketplace-rules";
import { createAccountStore } from "@ws/lib/account-store";

export type SavedSearch = { href: string; label: string; at: string };

const store = createAccountStore<readonly SavedSearch[]>("ws:saved-searches", [], (raw) =>
  Array.isArray(raw)
    ? raw.filter((s): s is SavedSearch => typeof s === "object" && s !== null && typeof s.href === "string" && s.href.startsWith("/search") && typeof s.label === "string")
    : [],
);

export function useSavedSearches() {
  return useSyncExternalStore(store.subscribe, store.get, () => store.initial);
}

export function saveSearch(href: string, label: string): "saved" | "full" {
  const list = store.get().filter((s) => s.href !== href);
  if (list.length >= rules.saved.maxSearches) return "full";
  store.set([{ href, label, at: new Date().toISOString() }, ...list]);
  return "saved";
}

export function unsaveSearch(href: string) {
  store.set(store.get().filter((s) => s.href !== href));
}
