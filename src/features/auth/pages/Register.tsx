import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@clerk/clerk-react';
import { useAuthRedirect } from '@/features/auth/hooks/useAuthRedirect';
import { FormSkeleton } from '@/components/app/page-skeleton';

export default function RegisterPage() {
  const { isLoaded, isSignedIn } = useAuth();
  const { toSignUp } = useAuthRedirect();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const returnUrlParam = searchParams.get('returnUrl');
  const returnUrl = returnUrlParam
    ? `${window.location.origin}${returnUrlParam}`
    : window.location.origin;

  useEffect(() => {
    if (!isLoaded) return;

    if (isSignedIn) {
      navigate(returnUrlParam || '/', { replace: true });
    } else {
      toSignUp(returnUrl);
    }
  }, [isLoaded, isSignedIn, toSignUp, returnUrl, navigate, returnUrlParam]);

  return <FormSkeleton label="Redirecting to sign up" />;
}
