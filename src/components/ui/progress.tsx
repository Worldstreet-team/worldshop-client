"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Progress as ProgressPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";

const progressVariants = cva("relative w-full overflow-hidden rounded-pill bg-surface-strong", {
  variants: {
    size: {
      sm: "h-1",
      default: "h-2",
      lg: "h-3",
    },
  },
  defaultVariants: {
    size: "default",
  },
});

const indicatorVariants = cva(
  "size-full rounded-pill transition-transform duration-slow ease-standard motion-reduce:transition-none",
  {
    variants: {
      tone: {
        brand: "bg-brand-solid",
        success: "bg-success-solid",
        neutral: "bg-fg",
      },
    },
    defaultVariants: {
      tone: "brand",
    },
  },
);

function Progress({
  className,
  value,
  max = 100,
  size,
  tone,
  ...props
}: React.ComponentProps<typeof ProgressPrimitive.Root> &
  VariantProps<typeof progressVariants> &
  VariantProps<typeof indicatorVariants>) {
  const percent = Math.min(Math.max(((value ?? 0) / max) * 100, 0), 100);

  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      value={value}
      max={max}
      className={cn(progressVariants({ size }), className)}
      {...props}
    >
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className={indicatorVariants({ tone })}
        style={{ transform: `translateX(-${100 - percent}%)` }}
      />
    </ProgressPrimitive.Root>
  );
}

export { Progress, progressVariants };
