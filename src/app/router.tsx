import { lazy, Suspense } from 'react';
import { createBrowserRouter, RouterProvider, Outlet, Navigate, useParams } from 'react-router-dom';
import WsRootLayout from '@ws/app/RootLayout';
import WsShopLayout from '@ws/app/ShopLayout';
import { WsSellerLayout, WsVendorLayout, wsNotFoundRoute, wsSellRoute, wsShopRoutes, wsVendorRoutes } from '@ws/app/routes';
import { BrowseRedirect, CategoryRedirect, ListingRedirect, SellerRedirect } from '@ws/app/redirects';
import { bridgeInAppLinks } from '@/app/inAppLinks';
import AdminLayout from '@/app/layouts/AdminLayout';
import AuthLayout from '@/app/layouts/AuthLayout';
import MallLayout from '@/app/layouts/MallLayout';
import { PageSkeleton } from '@/components/app/page-skeleton';
import { Preloader } from '@/components/app/preloader';
import RouteError from '@/components/app/route-error';
import ProtectedRoute from '@/features/auth/components/ProtectedRoute';
import InboxRedirect from '@/features/inbox/InboxRedirect';
import AdminRoute from '@/features/auth/components/AdminRoute';
import MallOwnerRoute from '@/features/auth/components/MallOwnerRoute';
import { SubstoreListingApiProvider } from '@/features/stores/context/ListingApiContext';

const LoginPage = lazy(() => import('@/features/auth/pages/Login'));
const RegisterPage = lazy(() => import('@/features/auth/pages/Register'));
const ForgotPasswordPage = lazy(() => import('@/features/auth/pages/ForgotPassword'));
const ResetPasswordPage = lazy(() => import('@/features/auth/pages/ResetPassword'));
const SetupPasswordPage = lazy(() => import('@/features/auth/pages/SetupPassword'));

const AccountPage = lazy(() => import('@/features/account/pages/Account'));
const ProfilePage = lazy(() => import('@/features/account/pages/Profile'));
const StoresDirectoryPage = lazy(() => import('@/features/directory/StoresDirectory'));
const MallsDirectoryPage = lazy(() => import('@/features/directory/MallsDirectory'));
const MarketplaceMallPage = lazy(() => import('@/features/directory/MallPage'));
const CategoriesPage = lazy(() => import('@/features/catalog/pages/Categories'));
const LegalPage = lazy(() => import('@/features/legal/pages/Legal'));

const AdminLoginPage = lazy(() => import('@/features/admin/pages/Login'));
const AdminDashboard = lazy(() => import('@/features/admin/pages/Dashboard'));
const AdminCategories = lazy(() => import('@/features/admin/pages/Categories'));
const AdminUsers = lazy(() => import('@/features/admin/pages/Users'));
const AdminPricing = lazy(() => import('@/features/admin/pages/Pricing'));
const AdminRevenue = lazy(() => import('@/features/admin/pages/Revenue'));
const AdminHeroSlides = lazy(() => import('@/features/admin/pages/HeroSlides'));

const VendorRegistration = lazy(() => import('@/features/stores/pages/Registration'));
const VendorProducts = lazy(() => import('@/features/stores/pages/Products'));
const VendorProductEdit = lazy(() => import('@/features/stores/pages/ProductEdit'));
const VendorSettings = lazy(() => import('@/features/stores/pages/Settings'));
const VendorReviews = lazy(() => import('@/features/reviews/pages/VendorReviews'));

const MallDashboard = lazy(() => import('@/features/malls/pages/Dashboard'));
const MallRegistration = lazy(() => import('@/features/malls/pages/Registration'));
const MallSubstores = lazy(() => import('@/features/malls/pages/Substores'));
const MallFeatured = lazy(() => import('@/features/malls/pages/Featured'));
const MallSettings = lazy(() => import('@/features/malls/pages/Settings'));
const SubstoreEdit = lazy(() => import('@/features/malls/pages/SubstoreEdit'));


const SuspenseWrapper = ({ children }: { children: React.ReactNode }) => (
  <Suspense fallback={<PageSkeleton />}>
    {children}
  </Suspense>
);

const PreloaderSuspense = ({ children }: { children: React.ReactNode }) => (
  <Suspense fallback={<Preloader />}>
    {children}
  </Suspense>
);

function EditRedirect() {
  const { id } = useParams<{ id: string }>();
  return <Navigate to={`/sell/${id}`} replace />;
}

function SubstorePage({ children }: { children: React.ReactNode }) {
  const { substoreId } = useParams<{ substoreId: string }>();
  if (!substoreId) return <Navigate to="/mall/stores" replace />;
  return (
    <SubstoreListingApiProvider substoreId={substoreId}>
      {children}
    </SubstoreListingApiProvider>
  );
}

const router = createBrowserRouter([
  {
    path: '/',
    element: <WsRootLayout />,
    errorElement: <RouteError />,
    children: [
      {
        element: <WsShopLayout />,
        children: [
          ...wsShopRoutes,
          { path: 'categories', element: <SuspenseWrapper><CategoriesPage /></SuspenseWrapper> },
          { path: 'stores', element: <SuspenseWrapper><StoresDirectoryPage /></SuspenseWrapper> },
          { path: 'malls', element: <SuspenseWrapper><MallsDirectoryPage /></SuspenseWrapper> },
          { path: 'malls/:slug', element: <SuspenseWrapper><MarketplaceMallPage /></SuspenseWrapper> },
          { path: 'vendor/register', element: <ProtectedRoute><SuspenseWrapper><VendorRegistration /></SuspenseWrapper></ProtectedRoute> },
          { path: 'mall/register', element: <ProtectedRoute><SuspenseWrapper><MallRegistration /></SuspenseWrapper></ProtectedRoute> },
          { path: 'terms', element: <SuspenseWrapper><LegalPage doc="terms" /></SuspenseWrapper> },
          { path: 'privacy', element: <SuspenseWrapper><LegalPage doc="privacy" /></SuspenseWrapper> },
          { path: 'safety-tips', element: <SuspenseWrapper><LegalPage doc="safety" /></SuspenseWrapper> },
          { path: 'cookies', element: <SuspenseWrapper><LegalPage doc="cookies" /></SuspenseWrapper> },
          {
            path: 'account',
            element: (
              <ProtectedRoute>
                <Outlet />
              </ProtectedRoute>
            ),
            children: [
              { index: true, element: <SuspenseWrapper><AccountPage /></SuspenseWrapper> },
              { path: 'messages', element: <InboxRedirect /> },
              { path: 'profile', element: <SuspenseWrapper><ProfilePage /></SuspenseWrapper> },
            ],
          },
        ],
      },
      { path: 'listings', element: <BrowseRedirect /> },
      { path: 'listings/:idOrSlug', element: <ListingRedirect /> },
      { path: 'stores/:slug', element: <SellerRedirect /> },
      { path: 'store/:slug', element: <SellerRedirect /> },
      { path: 'categories/:slug', element: <CategoryRedirect /> },
      {
        element: <WsSellerLayout />,
        children: [
          wsSellRoute,
          {
            path: 'vendor',
            element: <WsVendorLayout />,
            children: [
              ...wsVendorRoutes,
              { path: 'settings', element: <SuspenseWrapper><VendorSettings /></SuspenseWrapper> },
              { path: 'reviews', element: <SuspenseWrapper><VendorReviews /></SuspenseWrapper> },
              { path: 'messages', element: <InboxRedirect seller /> },
              { path: 'products', element: <Navigate to="/vendor/listings" replace /> },
              { path: 'products/new', element: <Navigate to="/sell/new" replace /> },
              { path: 'products/:id', element: <EditRedirect /> },
              { path: 'listings/new', element: <Navigate to="/sell/new" replace /> },
              { path: 'listings/:id', element: <EditRedirect /> },
              { path: '*', element: <Navigate to="/vendor" replace /> },
            ],
          },
        ],
      },
      { path: 'sell', element: <Navigate to="/sell/new" replace /> },
      { path: 'sell/start', element: <Navigate to="/vendor" replace /> },
      { path: 'products', element: <Navigate to="/search" replace /> },
      { path: 'products/:slug', element: <Navigate to="/search" replace /> },
      { path: 'category/:slug', element: <CategoryRedirect /> },
      { path: 'cart', element: <Navigate to="/search" replace /> },
      { path: 'help/terms', element: <Navigate to="/terms" replace /> },
      { path: 'help/privacy', element: <Navigate to="/privacy" replace /> },
      { path: 'help/cookies', element: <Navigate to="/cookies" replace /> },
      { path: 'checkout/*', element: <Navigate to="/search" replace /> },
      wsNotFoundRoute,
    ],
  },
  {
    path: '/auth/login',
    element: <PreloaderSuspense><LoginPage /></PreloaderSuspense>,
    errorElement: <RouteError />,
  },
  {
    path: '/auth/register',
    element: <PreloaderSuspense><RegisterPage /></PreloaderSuspense>,
    errorElement: <RouteError />,
  },
  {
    path: '/auth',
    element: <AuthLayout />,
    errorElement: <RouteError />,
    children: [
      {
        path: 'forgot-password',
        element: <ForgotPasswordPage />,
      },
      {
        path: 'reset-password',
        element: <ResetPasswordPage />,
      },
      {
        path: 'setup-password',
        element: <SetupPasswordPage />,
      },
      { path: '*', element: <Navigate to="/auth/login" replace /> },
    ],
  },
  {
    path: '/mall',
    element: (
      <MallOwnerRoute>
        <MallLayout />
      </MallOwnerRoute>
    ),
    errorElement: <RouteError />,
    children: [
      {
        index: true,
        element: <MallDashboard />,
      },
      {
        path: 'stores',
        element: <MallSubstores />,
      },
      {
        path: 'featured',
        element: <MallFeatured />,
      },
      {
        path: 'settings',
        element: <MallSettings />,
      },
      {
        path: 'stores/:substoreId/edit',
        element: <SubstoreEdit />,
      },
      {
        path: 'stores/:substoreId/products',
        element: <SubstorePage><VendorProducts /></SubstorePage>,
      },
      {
        path: 'stores/:substoreId/products/new',
        element: <SubstorePage><VendorProductEdit /></SubstorePage>,
      },
      {
        path: 'stores/:substoreId/products/:id',
        element: <SubstorePage><VendorProductEdit /></SubstorePage>,
      },
      {
        path: '*',
        element: <Navigate to="/mall" replace />,
      },
    ],
  },
  {
    path: '/admin/login',
    element: <AuthLayout />,
    errorElement: <RouteError />,
    children: [
      {
        index: true,
        element: <AdminLoginPage />,
      },
    ],
  },
  {
    path: '/admin',
    element: (
      <AdminRoute>
        <AdminLayout />
      </AdminRoute>
    ),
    errorElement: <RouteError />,
    children: [
      {
        index: true,
        element: <AdminDashboard />,
      },
      {
        path: 'categories',
        element: <AdminCategories />,
      },
      {
        path: 'hero',
        element: <AdminHeroSlides />,
      },
      {
        path: 'users',
        element: <AdminUsers />,
      },
      {
        path: 'pricing',
        element: <AdminPricing />,
      },
      {
        path: 'revenue',
        element: <AdminRevenue />,
      },
      {
        path: '*',
        element: <Navigate to="/admin" replace />,
      },
    ],
  },
]);

bridgeInAppLinks((to) => void router.navigate(to));

export default function AppRouter() {
  return <RouterProvider router={router} />;
}
