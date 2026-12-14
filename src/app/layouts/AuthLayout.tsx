import { Suspense } from 'react';
import { Outlet, Link } from 'react-router-dom';
import { FormSkeleton } from '@/components/app/page-skeleton';
import { Toasts } from '@/components/app/toasts';

export default function AuthLayout() {
  return (
    <div className="grid min-h-dvh scheme-light place-items-center bg-canvas px-gutter py-section font-sans text-fg">
      <div className="flex w-full max-w-sm flex-col items-center gap-stack-lg">
        <div className="flex w-full flex-col gap-stack-lg">
          <Link to="/" className="flex items-center gap-stack-sm self-start" aria-label="WorldStore home">
            <img src="/brand/wsa-tile.png" alt="" className="size-control-lg rounded-control" />
            <span className="flex flex-col">
              <span className="type-heading-4">WorldStore</span>
              <span className="type-overline text-fg-muted">Admin console</span>
            </span>
          </Link>

          <Suspense fallback={<FormSkeleton />}>
            <Outlet />
          </Suspense>
        </div>

        <div className="flex flex-col items-center gap-stack-xs text-center type-caption text-fg-muted">
          <p>&copy; {new Date().getFullYear()} WorldStore. All rights reserved.</p>
          <a href="https://worldstreet-ds.vercel.app" className="underline underline-offset-4 hover:text-fg">
            Built with the WorldStreet design system
          </a>
        </div>
      </div>

      <Toasts />
    </div>
  );
}
