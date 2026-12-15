import { useEffect } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@clerk/clerk-react';
import { useAuthRedirect } from '@/features/auth/hooks/useAuthRedirect';
import { FormSkeleton } from '@/components/app/page-skeleton';

export default function LoginPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { isLoaded, isSignedIn } = useAuth();
  const { toSignIn } = useAuthRedirect();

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
      toSignIn(returnUrl);
    }
  }, [isLoaded, isSignedIn, toSignIn, returnUrl, navigate, from, returnUrlParam]);

  return <FormSkeleton label="Redirecting to sign in" />;
}
