import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { isMigrated } from "@/features/shell/migrated";

/* The buyer pages' main area. The home page is on the WorldStreet design system; the
   others keep their old page styles until they move. */
export default function ShopLayout() {
  const { pathname } = useLocation();
  return (
    <main id="main" className={isMigrated(pathname) ? "mx-auto w-full max-w-page flex-1 px-gutter py-card-sm" : "cx-container ws-page"} tabIndex={-1}>
      <Outlet />
    </main>
  );
}

/**
 * A page that has not moved to the WorldStore UI yet, inside its shell. Its old styles
 * only apply under .ws-legacy (src/styles/main.scss), so the wrapper is what lets it
 * render as it did.
 */
export function LegacyPage() {
  return (
    <main id="main" className="cx-container ws-page" tabIndex={-1}>
      <div className="ws-legacy ws-legacy--embedded" data-ws-theme="worldstreet">
        <Outlet />
      </div>
    </main>
  );
}

/**
 * The same, for a legacy page inside a layout that already has the <main> (the Seller
 * Hub). Most legacy pages never set a title, so it does it for them, or the tab would
 * keep the previous page's.
 */
export function LegacyPanel({ title }: { title: string }) {
  useEffect(() => {
    document.title = `${title} · WorldStore Marketplace`;
  }, [title]);
  return (
    <div className="ws-legacy ws-legacy--embedded" data-ws-theme="worldstreet">
      <Outlet />
    </div>
  );
}
