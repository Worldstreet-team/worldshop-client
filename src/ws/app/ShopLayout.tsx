import { Outlet, useLocation } from "react-router-dom";
import { isChatPath } from "@/features/shell/chatPath";
import { cn } from "@/lib/utils";

export default function ShopLayout() {
  const chat = isChatPath(useLocation().pathname);
  return (
    <main
      id="main"
      className={cn("mx-auto w-full max-w-page flex-1 px-gutter py-card-sm", chat && "relative flex min-h-0 flex-col overflow-y-auto overscroll-contain")}
      tabIndex={-1}
    >
      <Outlet />
    </main>
  );
}
