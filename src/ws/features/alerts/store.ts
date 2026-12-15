import { useSyncExternalStore } from "react";
import { createAccountStore } from "@ws/lib/account-store";
import { emptyAlerts, parseAlerts, type AlertsState } from "./model";

const store = createAccountStore("ws:alerts", emptyAlerts, parseAlerts);
export function useAlerts() { return useSyncExternalStore(store.subscribe, store.get, () => store.initial); }
export const alertsNow = () => store.get();
export function updateAlerts(command: (s: AlertsState) => AlertsState) { store.set(command(store.get())); }
