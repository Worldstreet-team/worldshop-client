import { lazy, Suspense, type ComponentType, type ReactNode } from "react";
import { Outlet, type RouteObject } from "react-router-dom";
import { asPage, type PageModule } from "@ws/compat/page";
import NotFound, { NotFoundContent } from "@ws/app/not-found";
import { ListingLoading, ListingNotFound } from "@/features/listing/States";
import { ArticleLoading, GridLoading, InboxLoading, ListLoading, PageError, ResultsLoading, StoreLoading } from "@/features/shell/PageStates";
import SellerLayout from "@ws/app/(seller)/layout";
import VendorLayout from "@ws/app/(seller)/vendor/layout";
import { SellerGate } from "@ws/features/sell/SellerGate";
import { HomeLoading } from "@/features/home/skeletons";

const loadHome = () => import("@/features/home/HomePage");
const HomePage = lazy(loadHome);

type Options = Parameters<typeof asPage>[1];

const warmers: Array<() => Promise<unknown>> = [loadHome];

export function warmShopPages() {
  warmers.splice(0).forEach((warm) => void warm().catch(() => {}));
}

function page(load: () => Promise<PageModule>, options: Options, warm = true): ReactNode {
  let ready: ComponentType | null = null;
  let pending: Promise<{ default: ComponentType }> | null = null;
  const get = () =>
    (pending ??= load().then(
      (mod) => ({ default: (ready = asPage(mod, options) as ComponentType) }),
      (err) => {
        pending = null;
        throw err;
      },
    ));
  const Lazy = lazy(get);
  if (warm) warmers.push(get);
  function Page() {
    const Ready = ready;
    return Ready ? <Ready /> : <Lazy />;
  }
  return (
    <Suspense fallback={options.loading ?? null}>
      <Page />
    </Suspense>
  );
}

export const wsShopRoutes: RouteObject[] = [
  { index: true, element: <Suspense fallback={<HomeLoading />}><HomePage /></Suspense>, errorElement: <PageError what="listings" /> },
  { path: "search", element: page(() => import("@ws/app/(shop)/search/page"), { id: "search", loading: <ResultsLoading />, notFound: <NotFoundContent /> }), errorElement: <PageError what="these results" /> },
  {
    path: "listing/:slug",
    element: page(() => import("@ws/app/(shop)/listing/[slug]/page"), { id: "listing", loading: <ListingLoading />, notFound: <ListingNotFound /> }), errorElement: <PageError what="this listing" />,
  },
  { path: "seller/:handle", element: page(() => import("@ws/app/(shop)/seller/[handle]/page"), { id: "seller", loading: <StoreLoading />, notFound: <NotFoundContent /> }), errorElement: <PageError what="this shop" /> },
  { path: "saved", element: page(() => import("@ws/app/(shop)/saved/page"), { id: "saved", loading: <GridLoading />, notFound: <NotFoundContent /> }) },
  { path: "compare", element: page(() => import("@ws/app/(shop)/compare/page"), { id: "compare", loading: <GridLoading />, notFound: <NotFoundContent /> }) },
  { path: "inbox", element: page(() => import("@ws/app/(shop)/inbox/page"), { id: "inbox", loading: <InboxLoading />, notFound: <NotFoundContent /> }) },
  { path: "inbox/:id", element: page(() => import("@ws/app/(shop)/inbox/[id]/page"), { id: "thread", loading: <InboxLoading />, notFound: <NotFoundContent /> }) },
  { path: "offers", element: page(() => import("@ws/app/(shop)/offers/page"), { id: "offers", loading: <InboxLoading />, notFound: <NotFoundContent /> }) },
  { path: "notifications", element: page(() => import("@ws/app/(shop)/notifications/page"), { id: "notifications", loading: <ListLoading />, notFound: <NotFoundContent /> }) },
  {
    path: "help/*",
    element: page(() => import("@ws/app/(shop)/help/[[...slug]]/page"), {
      id: "help",
      loading: <ArticleLoading />,
      params: (raw) => ({ slug: raw["*"] ? raw["*"].split("/").filter(Boolean) : undefined }),
      notFound: <NotFoundContent />,
    }),
  },
  { path: "help", element: page(() => import("@ws/app/(shop)/help/[[...slug]]/page"), { id: "help-home", loading: <ArticleLoading />, params: () => ({ slug: undefined }), notFound: <NotFoundContent /> }) },
];

export function WsSellerLayout() {
  return (
    <SellerLayout>
      <SellerGate>
        <Outlet />
      </SellerGate>
    </SellerLayout>
  );
}

export function WsVendorLayout() {
  return (
    <VendorLayout>
      <Outlet />
    </VendorLayout>
  );
}

export const wsSellRoute: RouteObject = { path: "sell/:id", element: page(() => import("@ws/app/(seller)/sell/[id]/page"), { id: "sell", notFound: <NotFoundContent /> }, false) };

export const wsVendorRoutes: RouteObject[] = [
  { index: true, element: page(() => import("@ws/app/(seller)/vendor/page"), { id: "vendor", notFound: <NotFoundContent /> }, false) },
  { path: "listings", element: page(() => import("@ws/app/(seller)/vendor/listings/page"), { id: "vendor-listings", notFound: <NotFoundContent /> }, false) },
];

export const wsNotFoundRoute: RouteObject = { path: "*", element: <NotFound /> };
