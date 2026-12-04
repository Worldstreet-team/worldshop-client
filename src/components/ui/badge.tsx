import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex h-6 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden whitespace-nowrap rounded-pill border border-transparent px-3 type-label-sm transition-colors motion-reduce:transition-none [&>svg]:pointer-events-none [&>svg]:size-glyph-xs",
  {
    variants: {
      variant: {
        default: "bg-brand-solid text-brand-on-solid [a&]:hover:bg-brand-solid-hover",
        secondary: "bg-surface-hover text-fg [a&]:hover:bg-surface-strong",
        destructive: "bg-error-bg-subtle text-error-text [a&]:hover:bg-error-bg-hover",
        success: "bg-success-bg-subtle text-success-text [a&]:hover:bg-success-bg-hover",
        warning: "bg-warning-bg-subtle text-warning-text [a&]:hover:bg-warning-bg-hover",
        info: "bg-info-bg-subtle text-info-text [a&]:hover:bg-info-bg-hover",
        outline: "bg-surface-hover text-fg [a&]:hover:bg-surface-strong",
        ghost: "text-fg [a&]:hover:bg-surface-hover",
        link: "text-brand-text underline-offset-4 [a&]:hover:underline",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function Badge({
  className,
  variant = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span";

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
