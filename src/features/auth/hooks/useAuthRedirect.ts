import { useCallback } from 'react';
import { useClerk } from '@clerk/clerk-react';
import { useAuthStore } from '@/features/auth/store/authStore';

export function useAuthRedirect() {
  const clerk = useClerk();
  const { redirectToLogin, redirectToRegister } = useAuthStore();
  const ownPortal = clerk.instanceType === 'development';

  const toSignIn = useCallback(
    (returnUrl: string) => {
      if (ownPortal) void clerk.redirectToSignIn({ signInForceRedirectUrl: returnUrl, signUpForceRedirectUrl: returnUrl });
      else redirectToLogin(returnUrl);
    },
    [clerk, ownPortal, redirectToLogin],
  );

  const toSignUp = useCallback(
    (returnUrl: string) => {
      if (ownPortal) void clerk.redirectToSignUp({ signInForceRedirectUrl: returnUrl, signUpForceRedirectUrl: returnUrl });
      else redirectToRegister(returnUrl);
    },
    [clerk, ownPortal, redirectToRegister],
  );

  return { toSignIn, toSignUp };
}
