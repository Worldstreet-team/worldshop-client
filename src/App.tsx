import { useEffect } from 'react';
import { useAuth, useUser } from '@clerk/clerk-react';
import AppRouter from '@/app/router';
import ClerkTokenProvider from '@/app/providers/ClerkTokenProvider';
import QueryProvider from '@/app/providers/QueryProvider';
import { ContentSkeleton, PageSkeleton, ShellSkeleton } from '@/components/app/page-skeleton';
import { Preloader } from '@/components/app/preloader';
import { HomeLoading } from '@/features/home/skeletons';
import { useAuthStore } from '@/features/auth/store/authStore';
import '@/index.css';
import '@/platform-nav/nav/nav.css';

const CONSOLE_PATHS = ['/admin', '/auth', '/mall', '/vendor', '/login', '/register'];
const BUYER_AUTH_PATHS = ['/auth/login', '/auth/register'];

function App() {
  const { isLoaded, isSignedIn, userId } = useAuth();
  const { user: clerkUser } = useUser();
  const { syncClerkUser, clearUser } = useAuthStore();

   useEffect(() => {
    if (!isLoaded) return;

    if (isSignedIn && userId) {
      syncClerkUser(false, clerkUser ? {
        firstName: clerkUser.firstName ?? '',
        lastName: clerkUser.lastName ?? '',
        email: clerkUser.primaryEmailAddress?.emailAddress ?? '',
        avatar: clerkUser.hasImage ? clerkUser.imageUrl : undefined,
      } : null);
    } else {
      clearUser();
    }
          // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoaded, isSignedIn, userId, clerkUser?.id]);

   if (!isLoaded) {
    const { pathname } = window.location;
    if (BUYER_AUTH_PATHS.some((path) => pathname.startsWith(path))) return <Preloader />;
    if (CONSOLE_PATHS.some((path) => pathname.startsWith(path))) return <PageSkeleton className="min-h-svh" />;
    return <ShellSkeleton>{pathname === '/' ? <HomeLoading /> : <ContentSkeleton />}</ShellSkeleton>;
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
