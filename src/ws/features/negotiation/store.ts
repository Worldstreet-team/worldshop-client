"use client";
import { useSyncExternalStore } from "react";
import { createLocalStore } from "@ws/lib/local-store";
import { rules } from "@ws/config/marketplace-rules";

/* Unsent message text, kept on this device so it survives leaving the conversation. */
const drafts = createLocalStore<Record<string, string>>("ws:p2p:drafts", {}, (raw) => {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  return Object.fromEntries(Object.entries(raw).filter(([, v]) => typeof v === "string" && v.length <= rules.messaging.maxChars));
});
export function useDraft(id: string): [string, (value: string) => void] {
  const values = useSyncExternalStore(drafts.subscribe, drafts.get, () => drafts.initial);
  return [values[id] ?? "", (value) => drafts.set({ ...drafts.get(), [id]: value })];
}
