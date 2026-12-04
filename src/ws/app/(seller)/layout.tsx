import type { ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { isMigrated } from "@/features/shell/migrated";

/* The seller screens' main area. The sell wizard is on the WorldStreet design system;
   Seller Hub pages, with their sidebar (vendor/layout.tsx), keep the old page styles. */
export default function SellerLayout({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  return (
    <main id="main" className={isMigrated(pathname) ? "mx-auto w-full max-w-page flex-1 px-gutter py-card-sm" : "cx-container ws-page"}>
      {children}
    </main>
  );
}
