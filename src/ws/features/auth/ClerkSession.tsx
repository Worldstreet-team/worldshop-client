import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { setAccount } from "@ws/lib/account";
import { registerSignOut, setSession } from "./session";

const PER_ACCOUNT = [["ws-chat"], ["chat"]];

export function ClerkSession() {
  const { isAuthenticated, isInitialized, user, userId, logout } = useAuth();
  const client = useQueryClient();
  const firstName = user?.firstName?.trim() || null;
  const initials = `${firstName?.charAt(0) ?? ""}${user?.lastName?.trim().charAt(0) ?? ""}`.toUpperCase();
  const avatar = user?.avatar || null;
  const last = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    if (isInitialized) {
      if (last.current !== undefined && last.current !== userId) PER_ACCOUNT.forEach((queryKey) => client.removeQueries({ queryKey }));
      last.current = userId;
    }
    setAccount({ id: userId, ready: isInitialized });
    setSession({ signedIn: isAuthenticated, loaded: isInitialized, firstName, initials, avatar });
  }, [client, isAuthenticated, isInitialized, userId, firstName, initials, avatar]);

  useEffect(() => {
    registerSignOut(logout);
  }, [logout]);

  return null;
}
