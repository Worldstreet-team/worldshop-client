import { lazy, Suspense, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Outlet, ScrollRestoration, useNavigate } from "react-router-dom";
import { ScrollState } from "@ws/components/three/ScrollState";
import { Toasts } from "@/components/app/toasts";
import { registerRuntime } from "@ws/compat/runtime";
import { AlertsWatcher } from "@ws/features/alerts/AlertsWatcher";
import { ClerkSession } from "@ws/features/auth/ClerkSession";
import { SignInSheet } from "@ws/features/auth/SignInSheet";
import { CompareTray } from "@ws/features/compare/CompareTray";
import { useCanonical } from "@/app/useCanonical";
import { ShopFooter } from "@/features/shell/ShopFooter";
import { ShopDock } from "@/features/shell/ShopDock";
import { ShopHeader } from "@/features/shell/ShopHeader";
import { SkipLinks } from "@/features/shell/SkipLinks";
import { navCategories } from "@ws/features/shell/categories";
import { repos } from "@ws/lib/data";

// The voice agent calls OpenAI from the browser, which puts the key in the page's code.
// Local development only, until a server can hand out short-lived keys.
const VoiceButton = import.meta.env.DEV && import.meta.env.VITE_OPENAI_API_KEY ? lazy(() => import("@/features/voice/components/VoiceButton")) : null;

/*
 * app/layout.tsx as a react-router layout. The reference awaited its header data on
 * the server; here the shell renders at once and the category menu and search suggestions
 * fill in when the catalogue arrives. <html>/<body> attributes live in index.html.
 */

/** Lets module code (form actions, router.refresh) reach the router and the query cache. */
function RuntimeBridge() {
  const navigate = useNavigate();
  const client = useQueryClient();
  useEffect(() => registerRuntime(navigate, client), [navigate, client]);
  return null;
}

export default function RootLayout() {
  useCanonical();
  const { data } = useQuery({
    queryKey: ["ws-shell"],
    queryFn: async () => {
      const [trending, categories, listings] = await Promise.all([repos.search.trending(), repos.categories.list(), repos.listings.list()]);
      return { trending, nav: navCategories(categories, listings) };
    },
    staleTime: 5 * 60_000,
  });

  return (
    <>
      <RuntimeBridge />
      <ClerkSession />
      <ScrollRestoration />
      <div className="wsn-dock-space flex min-h-svh flex-col">
        <SkipLinks />
        <ShopHeader categories={data?.nav ?? []} trending={data?.trending ?? []} />
        <div className="flex flex-1 flex-col">
          <Outlet />
        </div>
        <ShopFooter />
      </div>
      <ShopDock />
      <CompareTray />
      <Toasts />
      {VoiceButton && (
        <Suspense fallback={null}>
          <VoiceButton />
        </Suspense>
      )}
      <SignInSheet />
      <AlertsWatcher />
      <ScrollState />
    </>
  );
}
