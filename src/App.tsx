import { useEffect } from 'react';
import { useAuth } from '@clerk/clerk-react';
import AppRouter from '@/app/router';
import ClerkTokenProvider from '@/app/providers/ClerkTokenProvider';
import QueryProvider from '@/app/providers/QueryProvider';
import { PageSkeleton } from '@/components/app/page-skeleton';
import { useAuthStore } from '@/features/auth/store/authStore';
import '@/index.css';
import '@/platform-nav/nav/nav.css';

function App() {
  const { isLoaded, isSignedIn, userId } = useAuth();
  const { syncClerkUser, clearUser } = useAuthStore();

   useEffect(() => {
    if (!isLoaded) return;

    if (isSignedIn && userId) {
           syncClerkUser();
    } else {
      clearUser();
    }
          // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoaded, isSignedIn, userId]);

   if (!isLoaded) {
    return <PageSkeleton className="min-h-svh" />;
  }

  return (
    <ClerkTokenProvider>
      <QueryProvider>
        <AppRouter />
      </QueryProvider>
    </ClerkTokenProvider>
  );
}

export default App;
