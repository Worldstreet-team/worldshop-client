import { useEffect } from "react";
import { Outlet } from "react-router-dom";

export default function ShopLayout() {
  return (
    <main id="main" className="mx-auto w-full max-w-page flex-1 px-gutter py-card-sm" tabIndex={-1}>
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
