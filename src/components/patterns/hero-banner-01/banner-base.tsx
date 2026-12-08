import * as React from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type BannerAction = { label: string; href: string };
// position is where the subject sits, such as "50% 25%", so cropping never loses it
type BannerImage = { src: string; alt: string; position?: string };
type BannerTone =
  | "ink"
  | "wine"
  | "forest"
  | "midnight"
  | "plum"
  | "violet"
  | "magenta"
  | "red"
  | "cobalt"
  | "orange"
  | "sunny"
  | "lime"
  | "mint";

// campaign colors are fixed in both themes; each fill is paired with an ink that stays readable on it
const TONES: Record<BannerTone, string> = {
  ink: "[--banner-fill:var(--color-zinc-950)] [--banner-ink:var(--color-zinc-50)]",
  wine: "[--banner-fill:var(--color-rose-950)] [--banner-ink:var(--color-zinc-50)]",
  forest: "[--banner-fill:var(--color-green-950)] [--banner-ink:var(--color-zinc-50)]",
  midnight: "[--banner-fill:var(--color-cobalt-950)] [--banner-ink:var(--color-zinc-50)]",
  plum: "[--banner-fill:var(--color-purple-950)] [--banner-ink:var(--color-zinc-50)]",
  violet: "[--banner-fill:var(--color-violet-600)] [--banner-ink:var(--color-zinc-50)]",
  magenta: "[--banner-fill:var(--color-magenta-600)] [--banner-ink:var(--color-zinc-50)]",
  red: "[--banner-fill:var(--color-red-600)] [--banner-ink:var(--color-zinc-50)]",
  cobalt: "[--banner-fill:var(--color-cobalt-600)] [--banner-ink:var(--color-zinc-50)]",
  orange: "[--banner-fill:var(--color-orange-500)] [--banner-ink:var(--color-orange-950)]",
  sunny: "[--banner-fill:var(--color-gold-400)] [--banner-ink:var(--color-gold-950)]",
  lime: "[--banner-fill:var(--color-lime-400)] [--banner-ink:var(--color-lime-950)]",
  mint: "[--banner-fill:var(--color-mint-500)] [--banner-ink:var(--color-mint-950)]",
};

const toneClass = (tone: BannerTone) =>
  cn(TONES[tone], "bg-(--banner-fill) text-(--banner-ink) [--ws-focus-ring:var(--banner-ink)]");

const TONE_BUTTON = "bg-(--banner-ink) text-(--banner-fill) hover:bg-(--banner-ink)/90";

function Banner({ className, ...props }: React.ComponentProps<"section">) {
  return (
    <section
      data-slot="banner"
      className={cn("@container relative isolate w-full overflow-hidden rounded-card", className)}
      {...props}
    />
  );
}

function Action({ action, onTone = false }: { action: BannerAction; onTone?: boolean }) {
  return (
    <Button asChild variant="inverse" size="lg" className={cn(onTone && TONE_BUTTON)}>
      <a href={action.href}>{action.label}</a>
    </Button>
  );
}

function Photo({ image, className }: { image: BannerImage; className?: string }) {
  return (
    <img
      src={image.src}
      alt={image.alt}
      loading="lazy"
      style={{ objectPosition: image.position }}
      className={cn("size-full object-cover", className)}
    />
  );
}

// words take one third and the picture two, so the subject lands on a third line
const THIRDS = "grid @3xl:grid-cols-2 @3xl:items-center @5xl:grid-cols-3";
const TWO_THIRDS = "@5xl:col-span-2";
const BIG = "font-(family-name:--ws-font-family-brand) font-semibold tracking-tight tabular-nums";
const HEADLINE = cn(BIG, "text-balance text-32 @5xl:text-48");

// banners led by a number give words two fifths, so the number fits and the subject stays near a third line
const FIGURE_SPLIT = "grid @3xl:min-h-104 @3xl:grid-cols-2 @5xl:grid-cols-5";
const FIGURE_COPY = "justify-center p-card @3xl:py-8 @3xl:pe-0 @3xl:ps-10 @5xl:col-span-2";
const FIGURE_ART = "@5xl:col-span-3";
const CHIP = "mb-4 rounded-pill bg-(--banner-ink) px-3 py-1 type-label text-(--banner-fill)";

type BannerFigure = { prefix?: string; value: string; suffix?: string };

// read as "up to 70% off", drawn with the small words stacked beside the number
function Figure({ figure, className }: { figure: BannerFigure; className?: string }) {
  const size = figure.value.length > 3 ? "text-60 @sm:text-76 @3xl:text-96" : "text-76 @sm:text-96 @3xl:text-120";
  return (
    <span className={cn("grid grid-cols-[auto_auto] justify-start gap-x-3", className)}>
      {figure.prefix && <span className={cn(BIG, "col-start-2 row-start-1 self-end text-16 uppercase")}>{figure.prefix}</span>}
      <span className={cn(BIG, "col-start-1 row-span-2 row-start-1 leading-none", size)}>{figure.value}</span>
      {figure.suffix && (
        <span className={cn(BIG, "col-start-2 row-start-2 self-start text-24 uppercase @5xl:text-32")}>{figure.suffix}</span>
      )}
    </span>
  );
}

// one order and rhythm everywhere: message, support, action, fine print
function Copy({
  eyebrow,
  eyebrowClassName,
  heading,
  body,
  bodyClassName,
  terms,
  className,
  children,
}: {
  eyebrow?: string;
  eyebrowClassName?: string;
  heading: React.ReactNode;
  body?: string;
  bodyClassName?: string;
  terms?: BannerAction;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className={cn("flex min-w-0 flex-col items-start", className)}>
      {eyebrow && <span className={cn(CHIP, eyebrowClassName)}>{eyebrow}</span>}
      {heading}
      {body && <p className={cn("mt-3 max-w-sm type-body", bodyClassName)}>{body}</p>}
      {children && <div className="mt-6 flex flex-wrap items-center gap-stack-sm">{children}</div>}
      {terms && (
        <a href={terms.href} className="mt-4 type-caption underline underline-offset-4">
          {terms.label}
        </a>
      )}
    </div>
  );
}

export {
  Banner,
  Action,
  Copy,
  Photo,
  toneClass,
  TONE_BUTTON,
  THIRDS,
  TWO_THIRDS,
  BIG,
  HEADLINE,
  Figure,
  FIGURE_SPLIT,
  FIGURE_COPY,
  FIGURE_ART,
  CHIP,
  type BannerFigure,
  type BannerAction,
  type BannerImage,
  type BannerTone,
};
