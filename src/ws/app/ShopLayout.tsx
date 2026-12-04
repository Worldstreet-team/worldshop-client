import { Outlet } from "react-router-dom";

export default function ShopLayout() {
  return (
    <main id="main" className="mx-auto w-full max-w-page flex-1 px-gutter py-card-sm" tabIndex={-1}>
      <Outlet />
    </main>
  );
}
