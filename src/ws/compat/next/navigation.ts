import { useMemo } from "react";
import { useLocation, useNavigate, useParams as useRouterParams } from "react-router-dom";
import { navigateFromOutside, refreshPages } from "../runtime";

export class NotFoundSignal extends Error {
  constructor() {
    super("NEXT_NOT_FOUND");
  }
}

export class RedirectSignal extends Error {
  readonly url: string;
  constructor(url: string) {
    super(`NEXT_REDIRECT ${url}`);
    this.url = url;
  }
}

let renderingPage = 0;

export async function withinPage<T>(run: () => Promise<T>): Promise<T> {
  renderingPage += 1;
  try {
    return await run();
  } finally {
    renderingPage -= 1;
  }
}

export function notFound(): never {
  throw new NotFoundSignal();
}

export function redirect(url: string): never {
  if (renderingPage > 0) throw new RedirectSignal(url);
  navigateFromOutside(url);
  return undefined as never;
}

export const permanentRedirect = redirect;

export function usePathname(): string {
  return useLocation().pathname;
}

export function useSearchParams(): URLSearchParams {
  const { search } = useLocation();
  return useMemo(() => new URLSearchParams(search), [search]);
}

export function useParams<T extends Record<string, string>>(): T {
  return useRouterParams() as T;
}

type NavOptions = { scroll?: boolean };

export function useRouter() {
  const navigate = useNavigate();
  return useMemo(
    () => ({
      push: (href: string, opts?: NavOptions) => navigate(href, { preventScrollReset: opts?.scroll === false }),
      replace: (href: string, opts?: NavOptions) => navigate(href, { replace: true, preventScrollReset: opts?.scroll === false }),
      back: () => navigate(-1),
      forward: () => navigate(1),
      refresh: () => refreshPages(),
      prefetch: () => undefined,
    }),
    [navigate],
  );
}
