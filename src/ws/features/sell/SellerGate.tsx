"use client";
import { useQuery } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { ShopIcon, WarningIcon } from "@worldstreet/icons";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/app/alert";
import { Spinner } from "@/components/app/spinner";
import { EmptyState } from "@/features/marketplace/EmptyState";
import { storeService } from "@/features/stores/api";
import { toApiError } from "@/shared/lib/api";
import { signIn, useSession } from "@ws/features/auth/session";

/*
 * VendorRoute's rules in the WorldStore UI. Owning a store is what makes someone a
 * seller, so the store is fetched rather than read from a profile flag: it can be
 * created mid-session. No store (404) goes to registration; any other failure is not
 * "no store" and offers a retry instead, or a real seller would be bounced off their
 * own hub by a network blip.
 */
export function SellerGate({ children }: { children: ReactNode }) {
  const { signedIn, loaded } = useSession();
  const store = useQuery({
    queryKey: ["vendor", "store"],
    queryFn: () => storeService.getMyStore().then((r) => r.data),
    enabled: signedIn,
    retry: (count, err) => toApiError(err, "").statusCode !== 404 && count < 2,
    staleTime: 60_000,
  });

  if (!loaded || (signedIn && store.isPending)) return <Spinner label="Loading your shop…" className="py-section" />;
  if (!signedIn)
    return (
      <EmptyState level="h1" icon={<ShopIcon />} title="Seller Hub" action={<Button type="button" onClick={signIn}>Sign in</Button>}>
        Sign in to manage your shop, drafts and listings.
      </EmptyState>
    );
  if (store.isError) {
    if (toApiError(store.error, "").statusCode === 404) return <Navigate to="/vendor/register" replace />;
    return (
      <EmptyState level="h1" icon={<WarningIcon />} title="We couldn't confirm your shop" action={<Button type="button" onClick={() => void store.refetch()}>Try again</Button>}>
        Check your connection and try again. This isn&apos;t the same as not having a shop.
      </EmptyState>
    );
  }
  if (store.data?.status === "BANNED")
    return (
      <EmptyState level="h1" icon={<WarningIcon />} title="Your shop is banned">
        Contact support if you think this is a mistake.
      </EmptyState>
    );
  return (
    <>
      {/* Suspended sellers keep read-only access; this is what tells them why nothing saves. */}
      {store.data?.status === "SUSPENDED" && (
        <Alert tone="info">Your shop is suspended and hidden from buyers. You can look around, but changes won&apos;t save. Contact support.</Alert>
      )}
      {children}
    </>
  );
}
