"use client";

import * as React from "react";
import { t } from "@/shared/i18n";
import { ChevronLeftIcon, ChevronRightIcon, PauseIcon, PlayIcon } from "@worldstreet/icons";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const REDUCED = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(REDUCED);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function BannerCarousel({
  children,
  label = t("Highlights"),
  interval = 6000,
  className,
  ...props
}: React.ComponentProps<"section"> & { label?: string; interval?: number }) {
  const slides = React.Children.toArray(children);
  const count = slides.length;
  const [index, setIndex] = React.useState(0);
  const [choice, setChoice] = React.useState<boolean | null>(null);
  const [hovered, setHovered] = React.useState(false);
  const [focused, setFocused] = React.useState(false);
  const reduced = React.useSyncExternalStore(
    subscribe,
    () => window.matchMedia(REDUCED).matches,
    () => true,
  );
  // autoplay starts only for people who have not asked for reduced motion
  const playing = choice ?? !reduced;
  // a slide being read or used stays put
  const running = playing && !hovered && !focused && count > 1;

  React.useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % count), interval);
    return () => clearTimeout(timer);
  }, [running, index, interval, count]);

  const go = (next: number) => setIndex((next + count) % count);

  const touch = React.useRef<number | null>(null);
  const swipe = (end: number) => {
    const moved = touch.current === null ? 0 : end - touch.current;
    touch.current = null;
    if (Math.abs(moved) < 40) return;
    const forward = document.documentElement.dir === "rtl" ? moved > 0 : moved < 0;
    go(index + (forward ? 1 : -1));
  };

  return (
    <section
      data-slot="banner-carousel"
      aria-roledescription="carousel"
      aria-label={label}
      className={cn("flex w-full flex-col gap-stack-sm", className)}
      {...props}
    >
      <div
        className="grid touch-pan-y"
        onTouchStart={(event) => {
          touch.current = event.touches[0].clientX;
        }}
        onTouchEnd={(event) => swipe(event.changedTouches[0].clientX)}
        aria-live={playing ? "off" : "polite"}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onFocus={() => setFocused(true)}
        onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && setFocused(false)}
      >
        {slides.map((slide, i) => (
          <div
            key={i}
            role="group"
            aria-roledescription="slide"
            aria-label={t("{i} of {count}", { i: i + 1, count })}
            inert={i !== index}
            // all slides share one cell, so the height never jumps between them
            className={cn(
              "col-start-1 row-start-1 grid min-w-0 transition-opacity duration-considered motion-reduce:transition-none",
              i === index ? "opacity-100" : "opacity-0",
            )}
          >
            {slide}
          </div>
        ))}
      </div>

      {count > 1 && (
        <div className="flex items-center justify-between gap-stack-sm">
          <div className="flex items-center gap-1">
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={t("Go to slide {i}", { i: i + 1 })}
                aria-current={i === index || undefined}
                onClick={() => go(i)}
                className="grid h-6 min-w-6 cursor-pointer place-items-center rounded-pill"
              >
                {/* the current dot is longer, so it does not rest on color alone */}
                <span className={cn("block h-2 rounded-pill transition-[width,background-color]", i === index ? "w-6 bg-fg" : "w-2 bg-surface-strong")} />
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1">
            <Button variant="secondary" size="icon-sm" aria-label={t("Previous slide")} onClick={() => go(index - 1)} className="rounded-pill">
              <ChevronLeftIcon className="rtl:-scale-x-100" />
            </Button>
            <Button variant="secondary" size="icon-sm" aria-label={t("Next slide")} onClick={() => go(index + 1)} className="rounded-pill">
              <ChevronRightIcon className="rtl:-scale-x-100" />
            </Button>
            <Button
              variant="secondary"
              size="icon-sm"
              aria-label={playing ? t("Pause slides") : t("Play slides")}
              onClick={() => setChoice(!playing)}
              className="rounded-pill"
            >
              {playing ? <PauseIcon /> : <PlayIcon />}
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}

export { BannerCarousel };
