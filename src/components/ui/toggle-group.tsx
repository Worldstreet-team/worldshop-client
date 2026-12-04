"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { ToggleGroup as ToggleGroupPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";

const toggleGroupItemVariants = cva(
  "inline-flex shrink-0 cursor-pointer press items-center justify-center gap-icon-gap whitespace-nowrap type-label transition-[color,background-color,scale] disabled:pointer-events-none disabled:opacity-disabled data-[state=on]:text-brand-text motion-reduce:transition-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-icon-sm",
  {
    variants: {
      variant: {
        // reads like a Chip: a pill with no fill until it is picked
        chip: "rounded-pill bg-surface-hover text-fg-secondary hover:bg-surface-strong data-[state=on]:bg-inverse-solid data-[state=on]:text-inverse-on-solid",
        // a framed picture, such as a colour shown as a product photo; the picked frame is 2px gold
        tile: "relative rounded-control bg-surface-default p-1 hover:bg-surface-hover after:pointer-events-none after:absolute after:-inset-px after:rounded-control after:border-2 after:border-brand-border after:opacity-0 data-[state=on]:after:opacity-100 [&>img]:size-full [&>img]:rounded-xs [&>img]:object-cover",
      },
      size: {
        sm: "",
        default: "",
        lg: "",
      },
    },
    compoundVariants: [
      { variant: "chip", size: "sm", className: "h-control-xs px-3" },
      { variant: "chip", size: "default", className: "h-control-sm px-control-x-sm" },
      { variant: "chip", size: "lg", className: "h-control-md px-control-x" },
      { variant: "tile", size: "sm", className: "size-control-md" },
      { variant: "tile", size: "default", className: "size-control-lg" },
      { variant: "tile", size: "lg", className: "size-16" },
    ],
    defaultVariants: {
      variant: "chip",
      size: "default",
    },
  },
);

type ToggleGroupStyle = VariantProps<typeof toggleGroupItemVariants>;

const ToggleGroupContext = React.createContext<ToggleGroupStyle>({});

function ToggleGroup({
  className,
  variant,
  size,
  children,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Root> & ToggleGroupStyle) {
  const style = React.useMemo(() => ({ variant, size }), [variant, size]);

  return (
    <ToggleGroupPrimitive.Root
      data-slot="toggle-group"
      data-variant={variant ?? "chip"}
      className={cn("flex flex-wrap items-center gap-2", className)}
      {...props}
    >
      <ToggleGroupContext.Provider value={style}>{children}</ToggleGroupContext.Provider>
    </ToggleGroupPrimitive.Root>
  );
}

function ToggleGroupItem({
  className,
  variant,
  size,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Item> & ToggleGroupStyle) {
  const group = React.useContext(ToggleGroupContext);

  return (
    <ToggleGroupPrimitive.Item
      data-slot="toggle-group-item"
      className={cn(
        toggleGroupItemVariants({
          variant: group.variant ?? variant,
          size: group.size ?? size,
        }),
        className,
      )}
      {...props}
    />
  );
}

export { ToggleGroup, ToggleGroupItem, toggleGroupItemVariants };
