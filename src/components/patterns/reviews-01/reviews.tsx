"use client";

import * as React from "react";
import { StarIcon, ThumbsUpIcon, BadgeCheckIcon } from "@worldstreet/icons";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { Progress } from "@/components/ui/progress";
import { Rating } from "@/components/ui/rating";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { t, tn } from '@/shared/i18n';

type Review = {
  id: string;
  author: string;
  rating: number;
  date: string;
  title?: string;
  body: string;
  variant?: string;
  verified?: boolean;
  helpful?: number;
  /** Replaces the formatted date, e.g. "Past month". */
  dateText?: string;
  reply?: { by: string; text: string };
};

type ReviewSort = "recent" | "helpful" | "highest" | "lowest";

const SORTS: { value: ReviewSort; label: string }[] = [
  { value: "recent", label: "Most recent" },
  { value: "helpful", label: "Most helpful" },
  { value: "highest", label: "Highest rated" },
  { value: "lowest", label: "Lowest rated" },
];

const PAGE = 3;

function ReviewItem({ review, locale, votes }: { review: Review; locale: string; votes: boolean }) {
  const [voted, setVoted] = React.useState(false);
  const helpful = (review.helpful ?? 0) + (voted ? 1 : 0);
  const date = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" }).format(new Date(review.date));

  return (
    <li className="flex flex-col gap-stack-sm py-stack-lg first:pt-0">
      <div className="flex items-center gap-stack-sm">
        <Avatar size="sm">
          <AvatarFallback>{review.author[0]}</AvatarFallback>
        </Avatar>
        <div className="flex min-w-0 flex-col">
          <span className="type-label text-fg">{review.author}</span>
          <span className="flex flex-wrap items-center gap-x-2 type-caption text-fg-muted">
            <time dateTime={review.date}>{review.dateText ?? date}</time>
            {review.verified && (
              <span className="flex items-center gap-1 text-success-text">
                <BadgeCheckIcon aria-hidden className="size-glyph-sm" />
                {t("Verified purchase")}
              </span>
            )}
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <Rating rating={review.rating} size="sm" />
        {review.title && <h3 className="type-label text-fg">{review.title}</h3>}
      </div>
      <p className="max-w-prose type-body-sm text-fg-secondary">{review.body}</p>
      {review.variant && <p className="type-caption text-fg-muted">{review.variant}</p>}

      {review.reply && (
        <div className="flex flex-col gap-1 rounded-control bg-surface-default p-card-sm">
          <p className="type-label-sm text-fg">{t("Reply from {name}", { name: review.reply.by })}</p>
          <p className="type-body-sm text-fg-secondary">{review.reply.text}</p>
        </div>
      )}

      {votes && <Button
        variant="ghost"
        size="sm"
        aria-pressed={voted}
        onClick={() => setVoted(!voted)}
        className="-ms-control-x-sm self-start text-fg-muted aria-pressed:text-brand-text"
      >
        <ThumbsUpIcon data-filled={voted} />
        {t("Helpful")}
        {helpful > 0 && <span className="tabular-nums">({helpful})</span>}
      </Button>}
    </li>
  );
}

function Reviews({
  reviews,
  title = "Reviews",
  titleHidden = false,
  locale = "en-US",
  verifiedFilter = true,
  votes = true,
  filters,
  className,
  ...props
}: React.ComponentProps<"section"> & {
  reviews: Review[];
  title?: string;
  /** For use under a heading of the caller's own. */
  titleHidden?: boolean;
  locale?: string;
  verifiedFilter?: boolean;
  votes?: boolean;
  /** The caller's own filter controls, ahead of the built-in ones. */
  filters?: React.ReactNode;
}) {
  const id = React.useId();
  const [stars, setStars] = React.useState<number | null>(null);
  const [verifiedOnly, setVerifiedOnly] = React.useState(false);
  const [sort, setSort] = React.useState<ReviewSort>("recent");
  const [shown, setShown] = React.useState(PAGE);

  const total = reviews.length;
  const average = total ? reviews.reduce((sum, r) => sum + r.rating, 0) / total : 0;
  const breakdown = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((r) => Math.round(r.rating) === star).length,
  }));

  const visible = reviews
    .filter((r) => (stars === null || Math.round(r.rating) === stars) && (!verifiedOnly || r.verified))
    .sort((a, b) => {
      if (sort === "helpful") return (b.helpful ?? 0) - (a.helpful ?? 0);
      if (sort === "highest") return b.rating - a.rating;
      if (sort === "lowest") return a.rating - b.rating;
      return b.date.localeCompare(a.date);
    });

  return (
    <section
      data-slot="reviews"
      aria-labelledby={`${id}-title`}
      className={cn("@container", className)}
      {...props}
    >
      <div className="grid gap-stack-xl @3xl:grid-cols-3">
        <div className="flex flex-col gap-stack-md">
          <h2 id={`${id}-title`} className={titleHidden ? "sr-only" : "type-section text-fg"}>
            {title}
          </h2>
          <div className="flex items-end gap-stack-sm">
            <span className="type-display-number text-fg tabular-nums">{average.toFixed(1)}</span>
            <div className="flex flex-col gap-1 pb-2">
              <Rating rating={average} />
              <span className="type-body-sm text-fg-muted">
                {tn(total, "{n} review", "{n} reviews")}
              </span>
            </div>
          </div>

          <ul aria-label={t("Filter by stars")} className="flex flex-col">
            {breakdown.map(({ star, count: n }) => {
              const active = stars === star;
              return (
                <li key={star}>
                  <button
                    type="button"
                    aria-pressed={active}
                    disabled={n === 0}
                    onClick={() => {
                      setStars(active ? null : star);
                      setShown(PAGE);
                    }}
                    className={cn(
                      "press group flex h-control-sm w-full cursor-pointer items-center gap-stack-sm rounded-sm px-2 transition-[color,background-color,scale] hover:bg-surface-hover disabled:cursor-default disabled:opacity-disabled disabled:hover:bg-transparent motion-reduce:transition-none",
                      active && "bg-brand-bg-subtle",
                    )}
                  >
                    <span className="flex w-8 shrink-0 items-center gap-1 type-label-sm text-fg tabular-nums">
                      {star}
                      <StarIcon data-filled aria-hidden className="size-glyph-sm text-brand-solid" />
                    </span>
                    <Progress value={n} max={total || 1} aria-hidden className="flex-1" />
                    <span className="w-8 shrink-0 text-end type-label-sm text-fg-muted tabular-nums">
                      {n}
                    </span>
                    <span className="sr-only">
                      {tn(star, "{n} star", "{n} stars")}, {tn(n, "{n} review", "{n} reviews")}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="flex flex-col gap-stack-lg @3xl:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-stack-sm">
            <div className="flex flex-wrap gap-stack-xs">
              {stars !== null && (
                <Chip onRemove={() => setStars(null)} removeLabel={`${t("Remove filter:")} ${tn(stars, "{n} star", "{n} stars")}`}>
                  {tn(stars, "{n} star", "{n} stars")}
                </Chip>
              )}
              {filters}
              {verifiedFilter && (
                <Chip selected={verifiedOnly} onClick={() => setVerifiedOnly(!verifiedOnly)}>
                  {t("Verified purchases")}
                </Chip>
              )}
            </div>
            <Select value={sort} onValueChange={(value) => setSort(value as ReviewSort)}>
              <SelectTrigger size="sm" aria-label={t("Sort reviews")}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent align="end">
                {SORTS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {t(option.label)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {visible.length ? (
            <ul aria-live="polite" className="flex flex-col">
              {visible.slice(0, shown).map((review) => (
                <ReviewItem key={review.id} review={review} locale={locale} votes={votes} />
              ))}
            </ul>
          ) : (
            <p className="py-stack-lg type-body-sm text-fg-muted">
              {t("No reviews match these filters.")}
            </p>
          )}

          {visible.length > shown && (
            <Button variant="outline" onClick={() => setShown(shown + PAGE)} className="self-start">
              {t("Show more reviews")}
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}

export { Reviews, type Review };
