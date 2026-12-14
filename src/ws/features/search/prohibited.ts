import { useSyncExternalStore } from "react";

let term: string | null = null;
const listeners = new Set<() => void>();

export function setProhibited(next: string | null) {
  if (next === term) return;
  term = next;
  listeners.forEach((l) => l());
}

export function useProhibited() {
  return useSyncExternalStore(
    (l) => (listeners.add(l), () => listeners.delete(l)),
    () => term,
    () => null,
  );
}
