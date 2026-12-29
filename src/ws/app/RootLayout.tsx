import { lazy, Suspense, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Outlet, ScrollRestoration, useLocation, useNavigate } from "react-router-dom";
import { ScrollState } from "@ws/components/three/ScrollState";
import { Toasts } from "@/components/app/toasts";
import { registerRuntime } from "@ws/compat/runtime";
import { AlertsWatcher } from "@ws/features/alerts/AlertsWatcher";
import { ClerkSession } from "@ws/features/auth/ClerkSession";
import { SignInSheet } from "@ws/features/auth/SignInSheet";
import { CompareTray } from "@ws/features/compare/CompareTray";
import { useCanonical } from "@/app/useCanonical";
import { cn } from "@/lib/utils";
import { isChatPath } from "@/features/shell/chatPath";
import { ShopFooter } from "@/features/shell/ShopFooter";
import { ShopDock } from "@/features/shell/ShopDock";
import { Header } from "@/features/shell/header/Header";
import { SkipLinks } from "@/features/shell/SkipLinks";
import { warmShopPages } from "@ws/app/routes";
import { ScrollMemory } from "@ws/app/ScrollMemory";
import { SmoothScroll } from "@ws/app/SmoothScroll";
import { navCategories } from "@ws/features/shell/categories";
import { repos } from "@ws/lib/data";

const VoiceButton = import.meta.env.DEV && import.meta.env.VITE_OPENAI_API_KEY ? lazy(() => import("@/features/voice/components/VoiceButton")) : null;

function RuntimeBridge() {
  const navigate = useNavigate();
  const client = useQueryClient();
  useEffect(() => registerRuntime(navigate, client), [navigate, client]);
  return null;
}

function useWarmPages() {
  useEffect(() => {
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (connection?.saveData) return;
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(warmShopPages, { timeout: 4000 });
      return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(warmShopPages, 2000);
    return () => window.clearTimeout(id);
  }, []);
}

export default function RootLayout() {
  useCanonical();
  useWarmPages();
  const chat = isChatPath(useLocation().pathname);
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
      <ScrollMemory />
      <SmoothScroll />
      <div data-chat-shell={chat || undefined} className={cn("wsn-dock-space flex flex-col", chat ? "relative h-dvh overflow-clip" : "min-h-svh")}>
        <SkipLinks footer={!chat} />
        <Header categories={data?.nav ?? []} trending={data?.trending ?? []} />
        <div className={cn("flex flex-1 flex-col", chat && "min-h-0")}>
          <Outlet />
        </div>
        {!chat && <ShopFooter categories={data?.nav ?? []} />}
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
