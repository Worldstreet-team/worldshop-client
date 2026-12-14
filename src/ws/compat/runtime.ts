import type { QueryClient } from "@tanstack/react-query";

let navigateImpl: ((to: string) => void) | null = null;
let client: QueryClient | null = null;

export function registerRuntime(navigate: (to: string) => void, queryClient: QueryClient) {
  navigateImpl = navigate;
  client = queryClient;
}

export function refreshPages() {
  void client?.invalidateQueries({ queryKey: ["ws-page"] });
}

export function navigateFromOutside(to: string) {
  refreshPages();
  if (navigateImpl) navigateImpl(to);
  else window.location.assign(to);
}
