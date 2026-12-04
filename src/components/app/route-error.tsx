import { useRouteError, isRouteErrorResponse } from 'react-router-dom';
import { Button } from '@/components/ui/button';

/**
 * Route-level error fallback. Replaces react-router's raw "Unexpected
 * Application Error" screen. A failed dynamic import (a stale chunk after a
 * new deploy) is the common case here — `vite:preloadError` in main.tsx
 * reloads once automatically, and this is the friendly backstop if that guard
 * has already fired.
 */
export default function RouteError() {
  const error = useRouteError();

  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : 'Something went wrong.';

  const isChunkError =
    error instanceof Error &&
    /dynamically imported module|Importing a module script failed|Failed to fetch/i.test(
      error.message,
    );

  return (
    <div role="alert" className="mx-auto flex min-h-[60dvh] w-full max-w-md flex-col items-center justify-center gap-stack-sm px-gutter py-section text-center">
      <h1 className="type-heading-2">{isChunkError ? 'A new version is available' : 'Something went wrong'}</h1>
      <p className="text-fg-muted">
        {isChunkError
          ? 'The store was updated while this tab was open. Reload to get the latest version.'
          : 'We hit an unexpected error. Reloading usually fixes it.'}
      </p>
      <Button type="button" onClick={() => window.location.reload()}>Reload page</Button>
      {!isChunkError && <p className="type-caption break-words text-fg-muted">{message}</p>}
    </div>
  );
}
