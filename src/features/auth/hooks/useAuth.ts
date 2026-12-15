import { useAuth as useClerkAuth, useClerk } from '@clerk/clerk-react';
import { useAuthStore } from '@/features/auth/store/authStore';

export function useAuth() {
  const { isLoaded, isSignedIn, userId } = useClerkAuth();
  const { signOut } = useClerk();
  const {
    user,
    isLoading,
    error,
    logout: storeLogout,
    redirectToLogin,
    redirectToRegister,
    clearError,
  } = useAuthStore();

  const logout = async () => {
    await signOut();
    storeLogout();
  };

  return {
    user,
    userId: isSignedIn ? (userId ?? null) : null,
    isAuthenticated: !!isSignedIn,
    isLoading: !isLoaded || isLoading,
    isInitialized: isLoaded,
    error,

    isAdmin: user?.role === 'ADMIN',
    isVerified: true,

    logout,
    login: redirectToLogin,
    register: redirectToRegister,
    clearError,
  };
}

export function useHasRole(role: string) {
  const { isSignedIn } = useClerkAuth();
  const { user } = useAuthStore();
  return !!isSignedIn && user?.role === role;
}

export function useRequireAuth() {
  const { isLoaded, isSignedIn } = useClerkAuth();
  const { user, isLoading } = useAuthStore();

  return {
    user,
    isLoading: !isLoaded || isLoading,
    isAuthenticated: !!isSignedIn,
  };
}
