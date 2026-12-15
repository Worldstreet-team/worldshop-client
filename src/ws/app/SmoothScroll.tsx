import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

const REDUCED = "(prefers-reduced-motion: reduce)";

export function SmoothScroll() {
  const { key } = useLocation();
  const lenis = useRef<Lenis | null>(null);

  useEffect(() => {
    const reduced = window.matchMedia(REDUCED);
    const locked = () => document.body.hasAttribute("data-scroll-locked");
    const hold = () => {
      if (locked()) lenis.current?.stop();
      else lenis.current?.start();
    };
    const sync = () => {
      if (reduced.matches) {
        lenis.current?.destroy();
        lenis.current = null;
      } else if (!lenis.current) {
        lenis.current = new Lenis({ autoRaf: true, allowNestedScroll: true });
        hold();
      }
    };
    const lock = new MutationObserver(hold);
    lock.observe(document.body, { attributes: true, attributeFilter: ["data-scroll-locked"] });
    reduced.addEventListener("change", sync);
    sync();
    return () => {
      lock.disconnect();
      reduced.removeEventListener("change", sync);
      lenis.current?.destroy();
      lenis.current = null;
    };
  }, []);

  useEffect(() => {
    lenis.current?.scrollTo(window.scrollY, { immediate: true, force: true });
  }, [key]);

  return null;
}
