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
import { Header } from "@/features/shell/header/Header";
import { SkipLinks } from "@/features/shell/SkipLinks";
import { navCategories } from "@ws/features/shell/categories";
import { repos } from "@ws/lib/data";

const VoiceButton = import.meta.env.DEV && import.meta.env.VITE_OPENAI_API_KEY ? lazy(() => import("@/features/voice/components/VoiceButton")) : null;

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
        <Header categories={data?.nav ?? []} trending={data?.trending ?? []} />
        <div className="flex flex-1 flex-col">
          <Outlet />
        </div>
        <ShopFooter categories={data?.nav ?? []} />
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
