import { useEffect } from "react";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { registerSignOut, setSession } from "./session";

/** Feeds Clerk's sign-in state and the profile's name and photo into the WorldStore session. */
export function ClerkSession() {
  const { isAuthenticated, isInitialized, user, logout } = useAuth();
  const firstName = user?.firstName?.trim() || null;
  const initials = `${firstName?.charAt(0) ?? ""}${user?.lastName?.trim().charAt(0) ?? ""}`.toUpperCase();
  const avatar = user?.avatar || null;

  useEffect(() => {
    setSession({ signedIn: isAuthenticated, loaded: isInitialized, firstName, initials, avatar });
  }, [isAuthenticated, isInitialized, firstName, initials, avatar]);

  useEffect(() => {
    registerSignOut(logout);
  }, [logout]);

  return null;
}
