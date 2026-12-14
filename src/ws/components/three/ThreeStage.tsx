"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { rules } from "@ws/config/marketplace-rules";
import { judge3D, reportDevice } from "@ws/lib/three/capability";
import { cn } from "@/lib/utils";
import type { Scene, SceneFactory } from "./types";
import { SCROLLING_EVENT, isScrolling } from "./ScrollState";

type Props = {
  load: () => Promise<SceneFactory>;
  fallback: ReactNode;
  draggable?: boolean;
  pointerScope?: "stage" | "parent";
  step?: number;
  className?: string;
};

type Status = "idle" | "live" | "off";

export function ThreeStage({ load, fallback, draggable = false, pointerScope = "stage", step = 0, className }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const loadRef = useRef(load);
  const sceneRef = useRef<Scene | null>(null);
  const stepRef = useRef(step);
  const [status, setStatus] = useState<Status>("idle");

  useEffect(() => {
    stepRef.current = step;
    sceneRef.current?.step?.(step);
  }, [step]);

  useEffect(() => {
    const el = ref.current!;
    if (!judge3D(reportDevice()).ok) return;

    let disposed = false;
    let scene: Scene | null = null;
    let renderer: import("three").WebGLRenderer | null = null;
    let visible = false;
    let started = false;
    let last = 0;
    const minFrame = 1000 / rules.three.maxFps - 1;
    const cleanups: (() => void)[] = [];

    const loop = (now: number) => {
      if (!scene || now - last < minFrame) return;
      const delta = last ? Math.min((now - last) / 1000, 0.1) : 0;
      last = now;
      scene.frame(now / 1000, delta);
    };
    const run = () => renderer?.setAnimationLoop(visible && !document.hidden && !isScrolling() ? loop : null);

    const stop = () => {
      if (disposed) return;
      disposed = true;
      cleanups.forEach((fn) => fn());
      renderer?.setAnimationLoop(null);
      sceneRef.current = null;
      scene?.dispose();
      renderer?.dispose();
      renderer?.forceContextLoss();
      renderer?.domElement.remove();
    };

    const start = async () => {
      started = true;
      const [THREE, factory] = await Promise.all([import("three"), loadRef.current()]);
      if (disposed) return;
      const canvas = document.createElement("canvas");
      canvas.className = "absolute inset-0 block size-full";
      canvas.setAttribute("aria-hidden", "true");
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, rules.three.maxPixelRatio));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      const { width, height } = el.getBoundingClientRect();
      renderer.setSize(width, height, false);

      scene = factory({
        THREE,
        renderer,
        width,
        height,
      });
      scene.step?.(stepRef.current);
      sceneRef.current = scene;
      scene.frame(0, 0);
      el.append(canvas);
      setStatus("live");

      const resize = new ResizeObserver(([entry]) => {
        const { width: w, height: h } = entry.contentRect;
        if (w === 0 || h === 0) return;
        renderer?.setSize(w, h, false);
        scene?.resize(w, h);
      });
      resize.observe(el);
      cleanups.push(() => resize.disconnect());

      const onLost = (e: Event) => {
        e.preventDefault();
        stop();
        setStatus("off");
      };
      canvas.addEventListener("webglcontextlost", onLost);
      document.addEventListener("visibilitychange", run);
      cleanups.push(() => document.removeEventListener("visibilitychange", run));
      window.addEventListener(SCROLLING_EVENT, run);
      cleanups.push(() => window.removeEventListener(SCROLLING_EVENT, run));

      const area = pointerScope === "parent" && el.parentElement ? el.parentElement : el;
      const onMove = (e: PointerEvent) => {
        const r = area.getBoundingClientRect();
        scene?.pointer?.(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1));
      };
      area.addEventListener("pointermove", onMove);
      cleanups.push(() => area.removeEventListener("pointermove", onMove));

      if (draggable) {
        let drag: { x: number; y: number } | null = null;
        const down = (e: PointerEvent) => {
          drag = { x: e.clientX, y: e.clientY };
          el.setPointerCapture(e.pointerId);
        };
        const move = (e: PointerEvent) => {
          if (!drag) return;
          scene?.drag?.(e.clientX - drag.x, e.clientY - drag.y);
          drag = { x: e.clientX, y: e.clientY };
        };
        const up = () => {
          if (drag) scene?.release?.();
          drag = null;
        };
        el.addEventListener("pointerdown", down);
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerup", up);
        el.addEventListener("pointercancel", up);
        cleanups.push(() => {
          el.removeEventListener("pointerdown", down);
          el.removeEventListener("pointermove", move);
          el.removeEventListener("pointerup", up);
          el.removeEventListener("pointercancel", up);
        });
      }
      run();
    };

    const near = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started) start().catch(() => setStatus("off"));
      },
      { rootMargin: "50% 0px" },
    );
    const onScreen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      run();
    });
    near.observe(el);
    onScreen.observe(el);

    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const onReduce = () => {
      if (!reduced.matches) return;
      stop();
      setStatus("off");
    };
    reduced.addEventListener("change", onReduce);

    return () => {
      near.disconnect();
      onScreen.disconnect();
      reduced.removeEventListener("change", onReduce);
      stop();
    };
  }, [draggable, pointerScope]);

  return (
    <div
      ref={ref}
      className={cn("relative isolate aspect-4/3 w-full overflow-hidden", draggable && "cursor-grab touch-pan-y active:cursor-grabbing", className)}
      data-status={status}
    >
      <div className={cn("absolute inset-0 transition-opacity duration-slow", status === "live" && "opacity-0")}>{fallback}</div>
    </div>
  );
}
