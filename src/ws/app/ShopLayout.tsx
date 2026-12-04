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
 * A page still on the old styles, inside a layout that already has the <main> (the Seller
 * Hub). Those styles only apply under .ws-legacy (src/styles/main.scss). Most legacy pages never set a title, so it does it for them, or the tab would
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
