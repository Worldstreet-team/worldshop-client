"use client";

import type * as React from "react";
import {
  Action,
  Banner,
  BIG,
  CHIP,
  Copy,
  Figure,
  FIGURE_ART,
  FIGURE_COPY,
  FIGURE_SPLIT,
  HEADLINE,
  Photo,
  toneClass,
  TONE_BUTTON,
  type BannerAction,
  type BannerFigure,
  type BannerImage,
  type BannerTone,
} from "@/components/patterns/hero-banner-01/banner-base";
import { Button } from "@/components/ui/button";
import { CodeButton } from "@/components/ui/code-button";
import { cn } from "@/lib/utils";

function Bolts() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 400 100"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 -z-1 size-full fill-gold-300 opacity-[0.28]"
    >
      <path d="M28 0h44L48 40h28L16 100l18-48H8zM96 0h16L98 24h14L82 62l9-30H80zM306 100h-30l18-34h-20l44-46-12 36h22zM372 0h40l-26 38h24l-56 62 18-48h-24z" />
    </svg>
  );
}

function Cutout({ image, className }: { image: BannerImage; className?: string }) {
  return <Photo image={image} className={cn("object-contain drop-shadow-modal", className)} />;
}

// the first product dominates; the others are half its size and sit behind it
const SPOTS = [
  "inset-y-0 left-1/4 z-1 w-1/2",
  "bottom-0 left-0 h-1/2 w-1/4 -rotate-12",
  "top-0 right-0 h-1/2 w-1/4 rotate-12",
];

function Cluster({ images }: { images: BannerImage[] }) {
  return (
    <div className="relative size-full">
      {images.slice(0, 3).map((image, index) => (
        <div key={image.src} className={cn("absolute", SPOTS[index])}>
          <Cutout image={image} />
        </div>
      ))}
    </div>
  );
}

const SHAPES = {
  star: "M24 3l6.4 13 14.3 2.1-10.4 10 2.5 14.2L24 35.6l-12.8 6.7 2.5-14.2-10.4-10L17.6 16z",
  coin: "M24 3a20.5 20.5 0 1 1 0 41 20.5 20.5 0 0 1 0-41z",
  plus: "M18 5h12v13h13v12H30v13H18V30H5V18h13z",
  spark: "M24 3c2 12 8.5 18.5 21 21-12.5 2.5-19 9-21 21-2-12-8.5-18.5-21-21C15.5 21.5 22 15 24 3z",
};
type DecorShape = keyof typeof SHAPES;

// spread around the products and kept off the words; sizes differ so they read as near and far
const DECOR_SPOTS = [
  "top-6 left-8 size-14 -rotate-12",
  "top-4 left-1/3 size-6 rotate-12",
  "bottom-6 left-1/2 size-10 rotate-12",
  "top-1/2 right-4 size-12 -rotate-6",
  "top-1/4 right-1/3 size-5",
];

function Decor({ shapes }: { shapes: readonly DecorShape[] }) {
  return shapes.slice(0, DECOR_SPOTS.length).map((shape, index) => {
    const gold = shape === "star" || shape === "coin";
    return (
      <svg
        key={index}
        aria-hidden
        viewBox="0 0 48 52"
        strokeWidth={4}
        strokeLinejoin="round"
        className={cn("absolute", DECOR_SPOTS[index])}
      >
        {/* the darker copy underneath is the shape's thickness */}
        <path d={SHAPES[shape]} transform="translate(0 4)" className={gold ? "fill-gold-600 stroke-gold-600" : "fill-zinc-300 stroke-zinc-300"} />
        <path d={SHAPES[shape]} className={gold ? "fill-gold-300 stroke-gold-300" : "fill-zinc-50 stroke-zinc-50"} />
        {shape === "coin" && <circle cx="24" cy="23.5" r="12" fill="none" className="stroke-gold-600" />}
      </svg>
    );
  });
}

const CENTRED = "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full";

// a spotlight and a floor shadow, so a cut-out is framed and stands on something
function Stage({
  images,
  className,
  behind,
  children,
}: {
  images: BannerImage[];
  className?: string;
  behind?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <div className={cn("relative h-80 @3xl:h-auto", className)}>
      <span aria-hidden className={cn(CENTRED, "size-128 bg-zinc-50/10")} />
      <span aria-hidden className={cn(CENTRED, "size-80 bg-zinc-50/25")} />
      <span aria-hidden className="absolute bottom-3 left-1/2 h-6 w-56 -translate-x-1/2 rounded-full bg-zinc-950/30 blur-md" />
      {behind}
      <div className="absolute inset-x-4 top-4 bottom-6">
        {images.length === 1 ? <Cutout image={images[0]} className="object-bottom" /> : <Cluster images={images} />}
      </div>
      {children}
    </div>
  );
}

// on phones the products tuck into the lower corner beside the button, so the banner stays short
const PHONE_ART = "@max-3xl:pointer-events-none @max-3xl:absolute @max-3xl:end-0 @max-3xl:bottom-0 @max-3xl:h-36 @max-3xl:w-1/2";
const PHONE_COPY = "@max-3xl:relative @max-3xl:z-1";
const PHONE_SPLIT = "h-full min-h-72 content-center";

// a name or headline at one size above every figure
function Lockup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <h2 className="flex flex-col items-start">
      <span className={cn(BIG, "text-balance text-32")}>{title}</span>
      {children}
    </h2>
  );
}

type DealBannerProps = {
  eyebrow?: string;
  title: string;
  figure: BannerFigure;
  body?: string;
  action: BannerAction;
  terms?: BannerAction;
  images: BannerImage[];
  tone?: BannerTone;
};

// the number is the message, such as a discount depth or a 0% payment plan
function DealBanner({ eyebrow, title, figure, body, action, terms, images, tone = "orange" }: DealBannerProps) {
  return (
    <Banner aria-label={title} className={toneClass(tone)}>
      <div className={cn(FIGURE_SPLIT, PHONE_SPLIT)}>
        <Copy
          className={cn(FIGURE_COPY, PHONE_COPY)}
          bodyClassName="@max-3xl:hidden"
          eyebrow={eyebrow}
          body={body}
          terms={terms}
          heading={
            <Lockup title={title}>
              <Figure figure={figure} className="mt-2" />
            </Lockup>
          }
        >
          <Action action={action} onTone />
        </Copy>
        <Stage images={images} className={cn(FIGURE_ART, PHONE_ART)} />
      </div>
    </Banner>
  );
}

type EventBannerProps = {
  label: string;
  date: string;
  body?: string;
  action: BannerAction;
  images: BannerImage[];
  tone?: BannerTone;
};

// a named sale day: the date holds the middle, a large and a small product frame it
function EventBanner({ label, date, body, action, images, tone = "red" }: EventBannerProps) {
  return (
    <Banner aria-label={`${label} ${date}`} className={toneClass(tone)}>
      <Bolts />
      <div className="grid grid-cols-2 items-center gap-stack-md p-card @3xl:min-h-104 @3xl:grid-cols-[1fr_auto_1fr]">
        <div className="order-2 h-24 self-end @3xl:order-1 @3xl:h-48">
          {images[1] && <Cutout image={images[1]} className="-rotate-12" />}
        </div>
        <div className="order-1 col-span-2 flex flex-col items-center text-center @3xl:order-2 @3xl:col-span-1">
          <h2 className="flex flex-col items-center">
            <span className={cn(CHIP, "uppercase")}>{label}</span>
            <span className={cn(BIG, "-rotate-3 rounded-md bg-gold-400 px-6 py-2 text-76 leading-none text-gold-950 @sm:text-96 @3xl:text-120")}>
              {date}
            </span>
          </h2>
          {body && <p className="mt-4 type-body">{body}</p>}
          <div className="mt-6">
            <Action action={action} onTone />
          </div>
        </div>
        <div className="order-3 h-40 @3xl:h-72">{images[0] && <Cutout image={images[0]} className="rotate-12" />}</div>
      </div>
    </Banner>
  );
}

type PriceBannerProps = {
  name: string;
  price: number;
  originalPrice?: number;
  currency?: string;
  locale?: string;
  perk?: string;
  action: BannerAction;
  terms?: BannerAction;
  image: BannerImage;
  tone?: BannerTone;
};

// a price good enough to lead with
function PriceBanner({
  name,
  price,
  originalPrice,
  currency = "USD",
  locale = "en-US",
  perk,
  action,
  terms,
  image,
  tone = "magenta",
}: PriceBannerProps) {
  const money = new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 });

  return (
    <Banner aria-label={name} className={toneClass(tone)}>
      <div className={FIGURE_SPLIT}>
        <Copy
          className={FIGURE_COPY}
          terms={terms}
          heading={
            <Lockup title={name}>
              {originalPrice && originalPrice > price && (
                <s className="mt-3 type-lead tabular-nums">
                  <span className="sr-only">Was </span>
                  {money.format(originalPrice)}
                </s>
              )}
              {/* the currency sign is set smaller so the digits carry the weight */}
              <span className={cn(BIG, "flex items-start text-48 leading-none @sm:text-60 @4xl:text-76")}>
                {money.formatToParts(price).map((part, index) => (
                  <span key={index} className={part.type === "currency" ? "mt-1 text-32" : undefined}>
                    {part.value}
                  </span>
                ))}
              </span>
              {perk && <span className="mt-3 -rotate-2 rounded-sm bg-gold-400 px-3 py-1 type-label text-gold-950">{perk}</span>}
            </Lockup>
          }
        >
          <Action action={action} onTone />
        </Copy>
        <Stage images={[image]} className={cn(FIGURE_ART, "order-first @3xl:order-none")} />
      </div>
    </Banner>
  );
}

type ShowcaseBannerProps = {
  title: string;
  highlight: string;
  sticker?: string;
  action: BannerAction;
  images: BannerImage[];
  // up to five small shapes that suit the theme
  decor?: readonly DecorShape[];
  tone?: BannerTone;
};

// a department or brand week: the products are the picture, a short name is the headline
function ShowcaseBanner({ title, highlight, sticker, action, images, decor, tone = "violet" }: ShowcaseBannerProps) {
  return (
    <Banner aria-label={`${title} ${highlight}`} className={toneClass(tone)}>
      <div className={cn(FIGURE_SPLIT, PHONE_SPLIT)}>
        <Copy
          className={cn(FIGURE_COPY, PHONE_COPY)}
          heading={
            <Lockup title={title}>
              <span className={cn(BIG, "mt-2 text-48 leading-none @lg:text-76 @4xl:text-96")}>{highlight}</span>
            </Lockup>
          }
        >
          <Action action={action} onTone />
        </Copy>
        <Stage images={images} behind={decor && <div className="@max-3xl:hidden"><Decor shapes={decor} /></div>} className={cn(FIGURE_ART, PHONE_ART)}>
          {sticker && (
            <span className="absolute right-6 bottom-6 z-2 -rotate-6 rounded-pill bg-gold-400 px-6 py-3 type-heading-2 text-gold-950 shadow-overlay">
              {sticker}
            </span>
          )}
        </Stage>
      </div>
    </Banner>
  );
}

type CampaignBannerProps = {
  title: string;
  figure?: BannerFigure;
  body?: string;
  action: BannerAction;
  image: BannerImage;
  tone?: BannerTone;
};

// a campaign with a face: for services and offers where people matter more than the item
function CampaignBanner({ title, figure, body, action, image, tone = "sunny" }: CampaignBannerProps) {
  return (
    <Banner aria-label={title} className={toneClass(tone)}>
      <div className={cn(FIGURE_SPLIT, "@3xl:h-104")}>
        <Copy
          className={FIGURE_COPY}
          body={body}
          heading={
            figure ? (
              <Lockup title={title}>
                <Figure figure={figure} className="mt-2" />
              </Lockup>
            ) : (
              <h2 className={cn(HEADLINE, "uppercase")}>{title}</h2>
            )
          }
        >
          <Action action={action} onTone />
        </Copy>
        <div className={cn(FIGURE_ART, "relative flex h-72 justify-center @3xl:h-full")}>
          <span aria-hidden className="absolute -bottom-32 size-128 rounded-full bg-zinc-50/25" />
          <div className="absolute -bottom-8 size-72 overflow-hidden rounded-full @3xl:-bottom-12 @3xl:size-96">
            <Photo image={image} />
          </div>
        </div>
      </div>
    </Banner>
  );
}

type ProductGridBannerProps = {
  title: string;
  figure: BannerFigure;
  code: string;
  terms?: BannerAction;
  images: BannerImage[];
  tone?: BannerTone;
};

// one code across several products, led by the first
function ProductGridBanner({ title, figure, code, terms, images, tone = "lime" }: ProductGridBannerProps) {
  return (
    <Banner aria-label={title} className={toneClass(tone)}>
      <div className={FIGURE_SPLIT}>
        <Copy
          className={FIGURE_COPY}
          terms={terms}
          heading={
            <Lockup title={title}>
              <Figure figure={figure} className="mt-2" />
            </Lockup>
          }
        >
          <CodeButton code={code} size="lg" className={TONE_BUTTON} />
        </Copy>
        <ul className={cn(FIGURE_ART, "grid h-72 grid-cols-3 grid-rows-2 gap-stack-sm p-card @3xl:h-auto")}>
          {images.slice(0, 3).map((image, index) => (
            <li key={image.src} className={cn("relative rounded-md bg-zinc-50", index === 0 && "col-span-2 row-span-2")}>
              <div className="absolute inset-4">
                <Photo image={image} className="object-contain" />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </Banner>
  );
}

type PromoCardsProps = {
  items: { title: string; body: string; action: BannerAction; image: BannerImage; tone?: BannerTone }[];
};

// small bright offers; the first is featured so the row has somewhere to start
function PromoCards({ items }: PromoCardsProps) {
  return (
    <div data-slot="promo-cards" className="@container w-full">
      <ul className="grid gap-stack-grid @3xl:grid-cols-3">
        {items.map((item, index) => {
          const lead = index === 0;
          return (
            <li key={item.title} className={cn("grid", lead && "@3xl:col-span-2 @3xl:row-span-2")}>
              <Banner aria-label={item.title} className={toneClass(item.tone ?? "sunny")}>
                <div className="flex h-full min-h-48 items-center gap-stack-sm p-card">
                  <div className="flex min-w-0 flex-1 flex-col items-start">
                    <h2 className={lead ? cn(BIG, "text-balance text-32 @2xl:text-60") : "type-heading-3"}>{item.title}</h2>
                    <p className={cn("mt-2", lead ? "type-body" : "type-body-sm")}>{item.body}</p>
                    <Button asChild variant="inverse" size={lead ? "lg" : "sm"} className={cn("mt-4", TONE_BUTTON)}>
                      <a href={item.action.href}>{item.action.label}</a>
                    </Button>
                  </div>
                  <div className={cn("relative w-2/5 shrink-0", lead ? "h-48 @2xl:h-80" : "h-32")}>
                    <span aria-hidden className={cn(CENTRED, "aspect-square w-full bg-zinc-50/25")} />
                    <div className="absolute inset-2">
                      <Cutout image={item.image} className="rotate-6" />
                    </div>
                  </div>
                </div>
              </Banner>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export {
  DealBanner,
  EventBanner,
  PriceBanner,
  ShowcaseBanner,
  CampaignBanner,
  ProductGridBanner,
  PromoCards,
  type DealBannerProps,
  type EventBannerProps,
  type PriceBannerProps,
  type ShowcaseBannerProps,
  type DecorShape,
  type CampaignBannerProps,
  type ProductGridBannerProps,
  type PromoCardsProps,
};
