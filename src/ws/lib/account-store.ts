import { accountNow, onAccountChange } from "./account";
import { createLocalStore, type LocalStore } from "./local-store";

export function createAccountStore<T>(key: string, initial: T, parse: (raw: unknown) => T): LocalStore<T> {
  const stores = new Map<string, LocalStore<T>>();

  function adopt(own: string) {
    try {
      const guest = window.localStorage.getItem(key);
      if (guest === null || window.localStorage.getItem(own) !== null) return;
      window.localStorage.setItem(own, guest);
      window.localStorage.removeItem(key);
      stores.delete(key);
    } catch {
      // storage is blocked: the account starts empty
    }
  }

  function now() {
    const { id } = accountNow();
    const own = id ? `${key}:${id}` : key;
    let store = stores.get(own);
    if (!store) {
      if (id && typeof window !== "undefined") adopt(own);
      store = createLocalStore(own, initial, parse);
      stores.set(own, store);
    }
    return store;
  }

  return {
    initial,
    get: () => now().get(),
    set: (next) => now().set(next),
    subscribe(listener) {
      let off = now().subscribe(listener);
      const offAccount = onAccountChange(() => {
        off();
        off = now().subscribe(listener);
        listener();
      });
      return () => {
        off();
        offAccount();
      };
    },
  };
}
