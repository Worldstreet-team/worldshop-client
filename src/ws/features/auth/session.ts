import { useSyncExternalStore } from "react";
import { toast } from "@/components/ui/toast";

export type Session = { signedIn: boolean; loaded: boolean; firstName: string | null; initials: string; avatar: string | null };

let current: Session = { signedIn: false, loaded: false, firstName: null, initials: "", avatar: null };
const sessionListeners = new Set<() => void>();

export function setSession(next: Session) {
  if (next.signedIn === current.signedIn && next.loaded === current.loaded && next.firstName === current.firstName && next.initials === current.initials && next.avatar === current.avatar) return;
  current = next;
  sessionListeners.forEach((l) => l());
}

let prompt: string | null = null;
const promptListeners = new Set<() => void>();

export function useAuthPrompt() {
  return useSyncExternalStore(
    (listener) => {
      promptListeners.add(listener);
      return () => {
        promptListeners.delete(listener);
      };
    },
    () => prompt,
    () => null,
  );
}

function setPrompt(value: string | null) {
  prompt = value;
  promptListeners.forEach((listener) => listener());
}

export function requestSignIn() {
  setPrompt("continue");
}

export function cancelSignIn() {
  setPrompt(null);
}

export function useSession(): Session {
  return useSyncExternalStore(
    (listener) => {
      sessionListeners.add(listener);
      return () => {
        sessionListeners.delete(listener);
      };
    },
    () => current,
    () => current,
  );
}

export function requireAuth(reason: string, action: () => void) {
  if (current.signedIn) {
    action();
    return;
  }
  setPrompt(reason);
  if (!document.getElementById("sign-in-sheet")) toast(`Sign in to ${reason}`, { action: { label: "Sign in", onClick: signIn } });
}

export function signIn() {
  setPrompt(null);
  const back = window.location.pathname + window.location.search;
  window.location.assign(`/auth/login?returnUrl=${encodeURIComponent(back)}`);
}

let signOutImpl: (() => Promise<unknown>) | null = null;

export function registerSignOut(fn: () => Promise<unknown>) {
  signOutImpl = fn;
}

export function signOut() {
  cancelSignIn();
  void signOutImpl?.();
}
