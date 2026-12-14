import { useEffect } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@clerk/clerk-react';
import { useAuthStore } from '@/features/auth/store/authStore';
import { FormSkeleton } from '@/components/app/page-skeleton';

export default function LoginPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { isLoaded, isSignedIn } = useAuth();
  const { redirectToLogin } = useAuthStore();

  const from = (location.state as { from?: { pathname: string } })?.from?.pathname;
  const returnUrlParam = searchParams.get('returnUrl');
  const returnUrl = returnUrlParam
    ? `${window.location.origin}${returnUrlParam}`
    : from
      ? `${window.location.origin}${from}`
      : window.location.origin;

  useEffect(() => {
    if (!isLoaded) return;

    if (isSignedIn) {
      navigate(returnUrlParam || from || '/', { replace: true });
    } else {
      redirectToLogin(returnUrl);
    }
  }, [isLoaded, isSignedIn, redirectToLogin, returnUrl, navigate, from, returnUrlParam]);

  return <FormSkeleton label="Redirecting to sign in" />;
}
