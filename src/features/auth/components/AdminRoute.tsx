import { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAdminAuthStore } from '@/features/auth/store/adminAuthStore';
import { PageSkeleton } from '@/components/app/page-skeleton';

interface AdminRouteProps {
  children: React.ReactNode;
}

export default function AdminRoute({ children }: AdminRouteProps) {
  const { status, checkSession } = useAdminAuthStore();
  const location = useLocation();

  useEffect(() => {
    if (status === 'unknown') void checkSession();
  }, [status, checkSession]);

  if (status === 'unknown' || status === 'checking') return <PageSkeleton className="min-h-dvh bg-canvas font-sans" />;

  if (status !== 'authed') {
    const returnUrl = encodeURIComponent(`${location.pathname}${location.search}`);
    return <Navigate to={`/admin/login?returnUrl=${returnUrl}`} replace />;
  }

  return <>{children}</>;
}
