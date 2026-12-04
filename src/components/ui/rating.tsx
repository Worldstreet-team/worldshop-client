"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Star as StarIcon } from "reicon-react";
import { cn } from "@/lib/utils";

const ratingVariants = cva("inline-flex shrink-0 items-center", {
  variants: {
    size: {
      sm: "gap-2",
      default: "gap-2",
      lg: "gap-3",
    },
  },
  defaultVariants: {
    size: "default",
  },
});

const starVariants = cva("shrink-0 fill-current", {
  variants: {
    size: {
      sm: "size-glyph-xs",
      default: "size-glyph-sm",
      lg: "size-icon-sm",
    },
  },
  defaultVariants: {
    size: "default",
  },
});

const valueVariants = cva("text-fg tabular-nums", {
  variants: {
    size: {
      sm: "type-label-sm",
      default: "type-label",
      lg: "type-label",
    },
  },
  defaultVariants: {
    size: "default",
  },
});

type RatingSize = VariantProps<typeof ratingVariants>["size"];

function Star({ fill, size }: { fill: number; size: RatingSize }) {
  return (
    <span className="relative inline-flex shrink-0">
      <StarIcon weight="Filled" aria-hidden className={cn(starVariants({ size }), "text-line")} />
      {fill > 0 && (
        <span
          className="absolute inset-y-0 left-0 overflow-hidden"
          style={{ width: `${fill * 100}%` }}
        >
          <StarIcon
            weight="Filled"
            aria-hidden
            className={cn(starVariants({ size }), "text-brand-solid")}
          />
        </span>
      )}
    </span>
  );
}

function Rating({
  rating,
  maxRating = 5,
  size = "default",
  showValue = false,
  editable = false,
  onRatingChange,
  label = "Rating",
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "onChange"> &
  VariantProps<typeof ratingVariants> & {
    rating: number;
    maxRating?: number;
    showValue?: boolean;
    editable?: boolean;
    onRatingChange?: (rating: number) => void;
    label?: string;
  }) {
  const [hovered, setHovered] = React.useState<number | null>(null);
  const starRefs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const shown = editable && hovered !== null ? hovered : rating;
  const stars = Array.from({ length: maxRating }, (_, i) => i + 1);
  const fillFor = (star: number) => Math.min(Math.max(shown - (star - 1), 0), 1);

  const select = (star: number) => {
    onRatingChange?.(star);
    starRefs.current[star - 1]?.focus();
  };

  const handleKeyDown = (event: React.KeyboardEvent, star: number) => {
    const next = {
      ArrowRight: star + 1,
      ArrowUp: star + 1,
      ArrowLeft: star - 1,
      ArrowDown: star - 1,
      Home: 1,
      End: maxRating,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    select(Math.min(Math.max(next, 1), maxRating));
  };

  const value = showValue && (
    <span data-slot="rating-value" className={valueVariants({ size })}>
      {shown.toFixed(1)}
    </span>
  );

  if (!editable) {
    return (
      <div
        role="img"
        aria-label={`Rated ${rating} out of ${maxRating}`}
        data-slot="rating"
        className={cn(ratingVariants({ size }), className)}
        {...props}
      >
        <span className="flex items-center">
          {stars.map((star) => (
            <Star key={star} fill={fillFor(star)} size={size} />
          ))}
        </span>
        {value}
      </div>
    );
  }

  // a radio group: one tab stop, arrow keys move and select like any radio
  const focusable = Math.min(Math.max(Math.round(rating), 1), maxRating);

  return (
    <div
      data-slot="rating"
      data-editable=""
      className={cn(ratingVariants({ size }), className)}
      {...props}
    >
      <div
        role="radiogroup"
        aria-label={label}
        className="flex items-center"
        onMouseLeave={() => setHovered(null)}
      >
        {stars.map((star) => (
          <button
            key={star}
            ref={(el) => {
              starRefs.current[star - 1] = el;
            }}
            type="button"
            role="radio"
            aria-checked={Math.round(rating) === star}
            aria-label={`${star} out of ${maxRating}`}
            tabIndex={star === focusable ? 0 : -1}
            onClick={() => select(star)}
            onKeyDown={(event) => handleKeyDown(event, star)}
            onMouseEnter={() => setHovered(star)}
            className={cn(
              "press relative inline-flex cursor-pointer rounded-xs transition-transform hover:scale-110 motion-reduce:transition-none motion-reduce:hover:scale-100",
              size === "sm" ? "after:absolute after:-inset-2" : "after:absolute after:-inset-1",
            )}
          >
            <Star fill={fillFor(star)} size={size} />
          </button>
        ))}
      </div>
      {value}
    </div>
  );
}

export { Rating, ratingVariants };
