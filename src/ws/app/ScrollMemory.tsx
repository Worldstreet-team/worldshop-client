import { useEffect, useLayoutEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

const WAIT_MS = 3000;
const TAKEOVER = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
const positions = new Map<string, number>();

export function ScrollMemory() {
  const { key } = useLocation();
  const type = useNavigationType();
  const current = useRef(key);
  const restoring = useRef(false);

  useEffect(() => {
    const save = () => {
      if (!restoring.current) positions.set(current.current, window.scrollY);
    };
    window.addEventListener("scroll", save, { passive: true });
    return () => window.removeEventListener("scroll", save);
  }, []);

  useLayoutEffect(() => {
    current.current = key;
    const target = type === "POP" ? positions.get(key) : undefined;
    if (!target) return;

    restoring.current = true;
    const reach = () => {
      window.scrollTo(0, target);
      return Math.abs(window.scrollY - target) < 2;
    };
    const observer = new ResizeObserver(() => {
      if (reach()) stop();
    });
    const timer = window.setTimeout(() => stop(), WAIT_MS);
    function stop() {
      restoring.current = false;
      observer.disconnect();
      window.clearTimeout(timer);
      TAKEOVER.forEach((name) => window.removeEventListener(name, stop));
    }
    TAKEOVER.forEach((name) => window.addEventListener(name, stop, { passive: true }));
    if (reach()) stop();
    else observer.observe(document.body);
    return stop;
  }, [key, type]);

  return null;
}
