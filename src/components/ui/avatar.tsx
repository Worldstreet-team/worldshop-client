"use client";

import * as React from "react";
import { Avatar as AvatarPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";

type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl";

function Avatar({
  className,
  size = "md",
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Root> & {
  size?: AvatarSize;
}) {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      data-size={size}
      className={cn(
        "group/avatar relative flex shrink-0 select-none rounded-pill",
        "data-[size=xs]:size-avatar-xs data-[size=sm]:size-avatar-sm data-[size=md]:size-avatar-md data-[size=lg]:size-avatar-lg data-[size=xl]:size-avatar-xl data-[size=2xl]:size-avatar-2xl",
        className,
      )}
      {...props}
    />
  );
}

function AvatarImage({
  className,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Image>) {
  return (
    <AvatarPrimitive.Image
      data-slot="avatar-image"
      className={cn("aspect-square size-full rounded-pill object-cover", className)}
      {...props}
    />
  );
}

function AvatarFallback({
  className,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Fallback>) {
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn(
        "flex size-full items-center justify-center rounded-pill bg-surface-strong type-label-sm text-fg-secondary",
        "group-data-[size=md]/avatar:type-label group-data-[size=lg]/avatar:type-label group-data-[size=xl]/avatar:type-heading-3 group-data-[size=2xl]/avatar:type-heading-2",
        className,
      )}
      {...props}
    />
  );
}

function AvatarBadge({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="avatar-badge"
      className={cn(
        "absolute right-0 bottom-0 z-1 inline-flex size-2 items-center justify-center rounded-pill bg-success-solid text-success-on-solid ring-2 ring-canvas select-none [&>svg]:hidden",
        "group-data-[size=md]/avatar:size-3 group-data-[size=lg]/avatar:size-3",
        "group-data-[size=xl]/avatar:size-4 group-data-[size=xl]/avatar:[&>svg]:block group-data-[size=xl]/avatar:[&>svg]:size-glyph-xs",
        "group-data-[size=2xl]/avatar:size-6 group-data-[size=2xl]/avatar:[&>svg]:block group-data-[size=2xl]/avatar:[&>svg]:size-glyph-sm",
        className,
      )}
      {...props}
    />
  );
}

function AvatarGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="avatar-group"
      className={cn(
        "group/avatar-group flex -space-x-2 *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-canvas",
        className,
      )}
      {...props}
    />
  );
}

function AvatarGroupCount({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="avatar-group-count"
      className={cn(
        "relative flex size-avatar-md shrink-0 items-center justify-center rounded-pill bg-surface-hover type-label text-fg-secondary ring-2 ring-canvas [&>svg]:size-icon-sm",
        "group-has-data-[size=xs]/avatar-group:size-avatar-xs group-has-data-[size=xs]/avatar-group:type-label-sm",
        "group-has-data-[size=sm]/avatar-group:size-avatar-sm group-has-data-[size=sm]/avatar-group:type-label-sm",
        "group-has-data-[size=lg]/avatar-group:size-avatar-lg",
        "group-has-data-[size=xl]/avatar-group:size-avatar-xl group-has-data-[size=xl]/avatar-group:type-heading-4",
        "group-has-data-[size=2xl]/avatar-group:size-avatar-2xl group-has-data-[size=2xl]/avatar-group:type-heading-3",
        className,
      )}
      {...props}
    />
  );
}

export {
  Avatar,
  AvatarImage,
  AvatarFallback,
  AvatarBadge,
  AvatarGroup,
  AvatarGroupCount,
  type AvatarSize,
};
