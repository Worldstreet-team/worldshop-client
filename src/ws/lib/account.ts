import { useSyncExternalStore } from "react";

export type Account = { id: string | null; ready: boolean };

let current: Account = { id: null, ready: false };
const listeners = new Set<() => void>();

export function setAccount(next: Account) {
  if (next.id === current.id && next.ready === current.ready) return;
  current = next;
  listeners.forEach((l) => l());
}

export const accountNow = () => current;

export function onAccountChange(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useAccount() {
  return useSyncExternalStore(onAccountChange, accountNow, accountNow);
}
