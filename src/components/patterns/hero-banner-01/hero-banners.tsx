"use client";

import * as React from "react";
import { CheckIcon } from "@worldstreet/icons";
import {
  Action,
  Banner,
  BIG,
  Copy,
  Figure,
  FIGURE_ART,
  FIGURE_COPY,
  FIGURE_SPLIT,
  HEADLINE,
  Photo,
  THIRDS,
  toneClass,
  TONE_BUTTON,
  TWO_THIRDS,
  type BannerAction,
  type BannerFigure,
  type BannerImage,
  type BannerTone,
} from "@/components/patterns/hero-banner-01/banner-base";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CodeButton } from "@/components/ui/code-button";
import { cn } from "@/lib/utils";

type OfferBannerProps = {
  title: string;
  figure: BannerFigure;
  body?: string;
  action: BannerAction;
  code: string;
  terms: BannerAction;
  images: BannerImage[];
  tone?: BannerTone;
};

// a discount with a code: what it is worth, how to claim it and what limits it
function OfferBanner({ title, figure, body, action, code, terms, images, tone = "wine" }: OfferBannerProps) {
  return (
    <Banner aria-label={title} className={toneClass(tone)}>
      <div className={FIGURE_SPLIT}>
        <Copy
          className={FIGURE_COPY}
          body={body}
          terms={terms}
          heading={
            <h2 className="flex flex-col items-start">
              <span className={cn(BIG, "text-balance text-32")}>{title}</span>
              <Figure figure={figure} className="mt-2" />
            </h2>
          }
        >
          <Action action={action} onTone />
          <CodeButton code={code} size="lg" variant="ghost" className="bg-(--banner-ink)/10 text-(--banner-ink) hover:bg-(--banner-ink)/20 hover:text-(--banner-ink)" />
        </Copy>
        <ul className={cn(FIGURE_ART, "grid h-72 grid-cols-3 grid-rows-2 gap-stack-sm p-card @3xl:h-auto")}>
          {images.slice(0, 3).map((image, index) => (
            <li key={image.src} className={cn("relative overflow-hidden rounded-md", index === 0 && "col-span-2 row-span-2")}>
              <Photo image={image} className="absolute inset-0" />
            </li>
          ))}
        </ul>
      </div>
    </Banner>
  );
}

type PhotoBannerProps = {
  eyebrow?: string;
  title: string;
  body?: string;
  action: BannerAction;
  image: BannerImage;
  scheme?: "dark" | "light";
};

function PhotoBanner({ eyebrow, title, body, action, image, scheme = "dark" }: PhotoBannerProps) {
  const light = scheme === "light";
  return (
    <Banner aria-label={title} className={light ? "bg-surface-default text-fg [--banner-fill:var(--ws-brand-on-solid)] [--banner-ink:var(--ws-brand-solid)]" : toneClass("ink")}>
      <Photo image={image} className="absolute inset-y-0 inset-end-0 -z-1 @3xl:w-2/3" />
      <div
        aria-hidden
        className={cn(
          "absolute inset-0 -z-1 bg-linear-to-t @3xl:bg-linear-to-r @3xl:from-33% @3xl:to-transparent @3xl:rtl:bg-linear-to-l",
          light
            ? "from-surface-default via-surface-default/85 to-surface-default/10 @3xl:from-surface-default @3xl:via-surface-default/70"
            : "from-zinc-950 via-zinc-950/70 to-zinc-950/10 @3xl:from-zinc-950 @3xl:via-zinc-950/50",
        )}
      />
      <div className="flex h-full min-h-72 items-end p-card @3xl:min-h-104 @3xl:items-center @3xl:py-8 @3xl:ps-10">
        <Copy className="@3xl:w-1/2 @5xl:w-2/5" eyebrow={eyebrow} heading={<h2 className={cn(HEADLINE, "@5xl:text-60")}>{title}</h2>} body={body}>
          {light ? (
            <Button asChild size="lg">
              <a href={action.href}>{action.label}</a>
            </Button>
          ) : (
            <Action action={action} onTone />
          )}
        </Copy>
      </div>
    </Banner>
  );
}

type CollectionBannerProps = {
  title: string;
  body?: string;
  action: BannerAction;
  images: BannerImage[];
  perk?: string;
};

// a curated edit: one lead item draws the eye, the rest show there is more to browse
function CollectionBanner({ title, body, action, images, perk }: CollectionBannerProps) {
  const [lead, ...rest] = images;
  const sides = [rest.slice(0, 2), rest.slice(2, 4)];
  const side = (column: BannerImage[], className: string) => (
    <ul className={cn("flex flex-col gap-stack-sm", className)}>
      {column.map((image) => (
        <li key={image.src} className="relative aspect-3/4 overflow-hidden rounded-md">
          <Photo image={image} className="absolute inset-0" />
        </li>
      ))}
    </ul>
  );

  return (
    <Banner aria-label={title} className="bg-surface-default text-fg">
      <div className={cn(THIRDS, "h-full content-center gap-stack-md @3xl:h-104")}>
        <Copy
          className="px-card pt-card @3xl:pe-0 @3xl:pt-0 @3xl:ps-10"
          heading={<h2 className={HEADLINE}>{title}</h2>}
          body={body}
          bodyClassName="text-fg-secondary @max-3xl:line-clamp-2"
        >
          <Action action={action} />
        </Copy>
        <div className={cn(TWO_THIRDS, "grid h-20 @max-3xl:mb-card grid-cols-4 grid-rows-1 gap-stack-sm overflow-hidden px-card @3xl:h-full @3xl:ps-0")}>
          {side(sides[0], "@3xl:-mt-8")}
          {lead && (
            <div className="relative col-span-2 overflow-hidden rounded-md @3xl:my-4">
              <Photo image={lead} className="absolute inset-0" />
              {perk && (
                <Badge variant="success" className="absolute bottom-3 left-3">
                  {perk}
                </Badge>
              )}
            </div>
          )}
          {side(sides[1], "@3xl:pt-10")}
        </div>
      </div>
    </Banner>
  );
}

function subscribeSecond(onTick: () => void) {
  const timer = window.setInterval(onTick, 1000);
  return () => window.clearInterval(timer);
}

const nowInSeconds = () => Math.floor(Date.now() / 1000);

type CountdownBannerProps = {
  title: string;
  body?: string;
  action: BannerAction;
  endsAt: string;
  endedTitle?: string;
  endedAction: BannerAction;
  tone?: BannerTone;
};

// a sale with a real end; once it passes the banner says so instead of showing zeros
function CountdownBanner({
  title,
  body,
  action,
  endsAt,
  endedTitle = "This sale has ended",
  endedAction,
  tone = "ink",
}: CountdownBannerProps) {
  const now = React.useSyncExternalStore(subscribeSecond, nowInSeconds, () => null);
  const left = now === null ? null : Math.max(Math.floor(new Date(endsAt).getTime() / 1000) - now, 0);
  const ended = left === 0;
  const parts = [
    { unit: "days", value: left === null ? null : Math.floor(left / 86400) },
    { unit: "hours", value: left === null ? null : Math.floor((left % 86400) / 3600) },
    { unit: "min", value: left === null ? null : Math.floor((left % 3600) / 60) },
    { unit: "sec", value: left === null ? null : left % 60 },
  ];

  return (
    <Banner aria-label={ended ? endedTitle : title} className={toneClass(tone)}>
      <div className={cn(THIRDS, "gap-stack-lg p-card @3xl:min-h-72 @3xl:px-10")}>
        <Copy heading={<h2 className={HEADLINE}>{ended ? endedTitle : title}</h2>} body={ended ? undefined : body}>
          <Action action={ended ? endedAction : action} onTone />
        </Copy>
        {!ended && (
          <div
            role="timer"
            aria-label={left === null ? "Time left" : `${parts[0].value} days ${parts[1].value} hours left`}
            className={cn(TWO_THIRDS, "flex justify-center gap-2 @3xl:gap-3")}
          >
            {parts.map((part) => (
              <div key={part.unit} aria-hidden className="flex flex-col items-center gap-stack-xs">
                <span
                  className={cn(
                    BIG,
                    "grid size-14 place-items-center rounded-md bg-(--banner-ink) text-24 text-(--banner-fill) @3xl:size-20 @3xl:text-40 @5xl:size-32 @5xl:text-76",
                  )}
                >
                  {part.value === null ? "--" : String(part.value).padStart(2, "0")}
                </span>
                <span className="type-label">{part.unit}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </Banner>
  );
}

type SpotlightBannerProps = {
  eyebrow?: string;
  title: string;
  body?: string;
  image: BannerImage;
  price: number;
  originalPrice?: number;
  currency?: string;
  locale?: string;
  details: BannerAction;
  onAddToCart: () => void | Promise<void>;
};

// one product, with its price, so it can be bought without opening another page
function SpotlightBanner({
  eyebrow,
  title,
  body,
  image,
  price,
  originalPrice,
  currency = "USD",
  locale = "en-US",
  details,
  onAddToCart,
}: SpotlightBannerProps) {
  const [state, setState] = React.useState<"idle" | "adding" | "added" | "failed">("idle");
  const money = new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 });

  const add = async () => {
    if (state === "adding") return;
    setState("adding");
    try {
      await onAddToCart();
      setState("added");
    } catch {
      setState("failed");
    }
  };

  return (
    <Banner aria-label={title} className="bg-surface-default text-fg">
      <div className={cn(THIRDS, "@3xl:min-h-104 @3xl:items-stretch")}>
        <div className="flex flex-col justify-center p-card @3xl:py-8 @3xl:pl-10">
          <Copy
            eyebrow={eyebrow}
            eyebrowClassName="bg-inverse-solid text-inverse-on-solid"
            heading={<h2 className={cn(BIG, "text-balance text-32")}>{title}</h2>}
            body={body}
            bodyClassName="text-fg-secondary"
          />
          <p className="mt-4 flex flex-wrap items-baseline gap-x-3">
            <span className={cn(BIG, "text-48 leading-none @sm:text-60")}>{money.format(price)}</span>
            {originalPrice && originalPrice > price && (
              <s className="type-body text-fg-muted tabular-nums">
                <span className="sr-only">Was </span>
                {money.format(originalPrice)}
              </s>
            )}
          </p>
          {originalPrice && originalPrice > price && (
            <Badge variant="success" className="mt-2 w-fit">
              Save {money.format(originalPrice - price)}
            </Badge>
          )}
          <div className="mt-6 flex flex-wrap items-center gap-stack-sm">
            <Button size="lg" onClick={add} aria-disabled={state === "adding"}>
              {state === "added" && <CheckIcon aria-hidden />}
              {state === "adding" ? "Adding…" : state === "added" ? "Added to cart" : "Add to cart"}
            </Button>
            <Button asChild variant="ghost" size="lg">
              <a href={details.href}>{details.label}</a>
            </Button>
          </div>
          <p role="status" className="mt-2 type-caption text-error-text empty:hidden">
            {state === "failed" ? "It was not added to your cart. Try again." : ""}
          </p>
        </div>
        <div className={cn(TWO_THIRDS, "relative order-first min-h-64 @3xl:order-0")}>
          <Photo image={image} className="absolute inset-0" />
        </div>
      </div>
    </Banner>
  );
}

type CategoryBannerProps = {
  title: string;
  action?: BannerAction;
  categories: { label: string; note?: string; href: string; image: BannerImage }[];
};

function CategoryBanner({ title, action, categories }: CategoryBannerProps) {
  const [lead, ...others] = categories;

  return (
    <Banner aria-label={title} className="bg-surface-default text-fg">
      <div className="flex flex-col gap-stack-md p-card">
        <div className="flex items-center justify-between gap-stack-sm">
          <h2 className="type-section">{title}</h2>
          {action && (
            <Button asChild variant="ghost" size="sm" className="hover:bg-surface-strong">
              <a href={action.href}>{action.label}</a>
            </Button>
          )}
        </div>
        <ul className="grid gap-stack-grid @3xl:grid-cols-3">
          {lead && (
            <li className="@3xl:col-span-2 @3xl:row-span-3">
              <a href={lead.href} className="group flex h-full flex-col gap-stack-sm rounded-md">
                <span className="relative block min-h-56 flex-1 overflow-hidden rounded-md">
                  <Photo
                    image={lead.image}
                    className="absolute inset-0 transition-transform duration-slow group-hover:scale-105 motion-reduce:transition-none"
                  />
                </span>
                <span className="flex flex-col">
                  <span className="type-heading-2">{lead.label}</span>
                  {lead.note && <span className="type-body-sm text-fg-muted">{lead.note}</span>}
                </span>
              </a>
            </li>
          )}
          {others.slice(0, 3).map((category) => (
            <li key={category.label}>
              <a href={category.href} className="group flex items-center gap-stack-md rounded-md">
                <span className="relative block size-24 shrink-0 overflow-hidden rounded-md">
                  <Photo
                    image={category.image}
                    className="absolute inset-0 transition-transform duration-slow group-hover:scale-105 motion-reduce:transition-none"
                  />
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="type-heading-4">{category.label}</span>
                  {category.note && <span className="type-body-sm text-fg-muted">{category.note}</span>}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </Banner>
  );
}

type SellerBannerProps = {
  title: string;
  action: BannerAction;
  image: BannerImage;
  benefits: { icon: React.ReactNode; title: string; text: string }[];
};

// the supply side: why sell here, answered before the button
function SellerBanner({ title, action, image, benefits }: SellerBannerProps) {
  return (
    <Banner aria-label={title} className="bg-surface-default text-fg">
      <div className={cn(THIRDS, "h-full @3xl:min-h-104 @3xl:items-stretch")}>
        <div className={cn(TWO_THIRDS, "relative min-h-40 @max-3xl:hidden")}>
          <Photo image={image} className="absolute inset-0" />
        </div>
        <div className="flex flex-col items-start p-card @max-3xl:justify-center @3xl:px-8">
          <h2 className={cn(BIG, "text-balance text-32")}>{title}</h2>
          <ul className="mt-4 flex flex-col gap-stack-sm">
            {benefits.map(({ icon, title: name, text }) => (
              <li key={name} className="flex gap-stack-sm">
                <span aria-hidden className="shrink-0 [&>svg]:size-icon-md">
                  {icon}
                </span>
                <span className="flex flex-col">
                  <span className="type-label">{name}</span>
                  <span className="type-body-sm text-fg-muted @max-3xl:hidden">{text}</span>
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-6">
            <Action action={action} />
          </div>
        </div>
      </div>
    </Banner>
  );
}

type SplitBannerProps = {
  items: { title: string; body?: string; action: BannerAction; image: BannerImage; tone?: BannerTone }[];
};

// a lead campaign at two thirds and a second at one, so both show and one clearly leads
function SplitBanner({ items }: SplitBannerProps) {
  return (
    <div data-slot="split-banner" className="@container w-full">
      <div className="grid gap-stack-grid @3xl:grid-cols-3">
        {items.slice(0, 2).map((item, index) => {
          const lead = index === 0;
          return (
            <Banner key={item.title} aria-label={item.title} className={cn(toneClass(item.tone ?? "ink"), lead && "@3xl:col-span-2")}>
              <Photo image={item.image} className={cn("absolute -z-1", lead ? "inset-y-0 right-0 w-2/3" : "inset-0")} />
              <div
                aria-hidden
                className={cn(
                  "absolute inset-0 -z-1 from-(--banner-fill) to-transparent",
                  lead ? "bg-linear-to-r from-33%" : "bg-linear-to-t from-40%",
                )}
              />
              <div className={cn("flex h-full min-h-80 flex-col items-start p-card", lead ? "w-2/3 justify-center" : "justify-end")}>
                <h2 className={lead ? cn(BIG, "text-balance text-32 @2xl:text-48") : "type-heading-3"}>{item.title}</h2>
                {item.body && <p className="mt-2 type-body-sm">{item.body}</p>}
                <Button asChild variant="inverse" size={lead ? "lg" : "default"} className={cn("mt-4", TONE_BUTTON)}>
                  <a href={item.action.href}>{item.action.label}</a>
                </Button>
              </div>
            </Banner>
          );
        })}
      </div>
    </div>
  );
}

export {
  OfferBanner,
  PhotoBanner,
  CollectionBanner,
  CountdownBanner,
  SpotlightBanner,
  CategoryBanner,
  SellerBanner,
  SplitBanner,
  type BannerAction,
  type BannerImage,
  type BannerTone,
  type OfferBannerProps,
  type PhotoBannerProps,
  type CollectionBannerProps,
  type CountdownBannerProps,
  type SpotlightBannerProps,
  type CategoryBannerProps,
  type SellerBannerProps,
  type SplitBannerProps,
};
