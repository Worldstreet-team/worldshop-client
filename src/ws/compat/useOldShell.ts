import { useLayoutEffect } from "react";

/*
 * The attributes the pre-WorldStreet styles hang off. They are set only while an
 * unmigrated screen is mounted, so none of it reaches the screens that have moved.
 * Delete with the last of those screens.
 */
export function useOldShell() {
  useLayoutEffect(() => {
    document.documentElement.setAttribute("data-theme", "dark");
    document.body.classList.add("cx-root");
    document.body.setAttribute("data-brand", "worldstreet");
    return () => {
      document.documentElement.removeAttribute("data-theme");
      document.body.classList.remove("cx-root");
      document.body.removeAttribute("data-brand");
    };
  }, []);
}
