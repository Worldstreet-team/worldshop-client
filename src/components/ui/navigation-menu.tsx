"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { ChevronDown as ChevronDownIcon } from "reicon-react";
import { NavigationMenu as NavigationMenuPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";

type NavigationMenuVariant = "default" | "line";

const NavigationMenuContext = React.createContext<{
  openOnClick: boolean;
  variant: NavigationMenuVariant;
}>({ openOnClick: false, variant: "default" });

// radix skips its own hover handlers when an event's default is prevented
function blockHover<E extends React.SyntheticEvent>(
  enabled: boolean,
  handler?: (event: E) => void,
) {
  return (event: E) => {
    handler?.(event);
    if (enabled) event.preventDefault();
  };
}

function NavigationMenu({
  className,
  children,
  viewport = true,
  viewportClassName,
  openOnClick = false,
  variant = "default",
  ...props
}: React.ComponentProps<typeof NavigationMenuPrimitive.Root> & {
  viewport?: boolean;
  viewportClassName?: string;
  openOnClick?: boolean;
  variant?: NavigationMenuVariant;
}) {
  const context = React.useMemo(() => ({ openOnClick, variant }), [openOnClick, variant]);

  return (
    <NavigationMenuContext.Provider value={context}>
      <NavigationMenuPrimitive.Root
        data-slot="navigation-menu"
        data-viewport={viewport}
        data-variant={variant}
        className={cn(
          "group/navigation-menu relative flex max-w-max flex-1 items-center justify-center",
          className,
        )}
        {...props}
      >
        {children}
        {viewport && <NavigationMenuViewport className={viewportClassName} />}
      </NavigationMenuPrimitive.Root>
    </NavigationMenuContext.Provider>
  );
}

function NavigationMenuList({
  className,
  ...props
}: React.ComponentProps<typeof NavigationMenuPrimitive.List>) {
  const { variant } = React.useContext(NavigationMenuContext);

  return (
    <NavigationMenuPrimitive.List
      data-slot="navigation-menu-list"
      className={cn(
        "group flex flex-1 list-none items-center justify-center",
        variant === "line" ? "gap-4" : "gap-1",
        className,
      )}
      {...props}
    />
  );
}

function NavigationMenuItem({
  className,
  ...props
}: React.ComponentProps<typeof NavigationMenuPrimitive.Item>) {
  return (
    <NavigationMenuPrimitive.Item
      data-slot="navigation-menu-item"
      className={cn("relative", className)}
      {...props}
    />
  );
}

const navigationMenuTriggerStyle = cva(
  "group relative inline-flex h-control-md w-max shrink-0 cursor-pointer items-center justify-center gap-icon-gap type-label whitespace-nowrap transition-colors disabled:pointer-events-none disabled:opacity-disabled motion-reduce:transition-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-icon-sm",
  {
    variants: {
      variant: {
        default:
          "rounded-pill px-control-x text-fg hover:bg-surface-hover data-[active]:text-brand-text data-[state=open]:bg-surface-hover",
        // label, icon and underline share brand-text: brand-solid is too faint for text on a light canvas
        // gold marks the current page only; hover and open are neutral
        line: "px-1 text-fg-muted hover:text-fg data-[active]:text-brand-text data-[state=open]:text-fg after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-brand-text after:opacity-0 after:transition-opacity data-[active]:after:opacity-100 motion-reduce:after:transition-none",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function NavigationMenuTrigger({
  className,
  children,
  onPointerMove,
  onPointerLeave,
  ...props
}: React.ComponentProps<typeof NavigationMenuPrimitive.Trigger>) {
  const { openOnClick, variant } = React.useContext(NavigationMenuContext);

  return (
    <NavigationMenuPrimitive.Trigger
      data-slot="navigation-menu-trigger"
      onPointerMove={blockHover(openOnClick, onPointerMove)}
      onPointerLeave={blockHover(openOnClick, onPointerLeave)}
      className={cn(navigationMenuTriggerStyle({ variant }), className)}
      {...props}
    >
      {children}
      {variant === "default" && (
        <ChevronDownIcon
        aria-hidden
        data-slot="navigation-menu-caret"
        className="size-glyph-sm text-fg-muted transition-transform duration-standard group-data-[state=open]:rotate-180 motion-reduce:transition-none"
        />
      )}
    </NavigationMenuPrimitive.Trigger>
  );
}

function NavigationMenuContent({
  className,
  onPointerEnter,
  onPointerLeave,
  ...props
}: React.ComponentProps<typeof NavigationMenuPrimitive.Content>) {
  const { openOnClick } = React.useContext(NavigationMenuContext);

  return (
    <NavigationMenuPrimitive.Content
      data-slot="navigation-menu-content"
      onPointerEnter={blockHover(openOnClick, onPointerEnter)}
      onPointerLeave={blockHover(openOnClick, onPointerLeave)}
      className={cn(
        "top-0 left-0 w-full p-stack-xs transition-opacity duration-standard starting:opacity-0 motion-reduce:transition-none md:absolute md:w-auto",
        "group-data-[viewport=false]/navigation-menu:top-full group-data-[viewport=false]/navigation-menu:mt-2 group-data-[viewport=false]/navigation-menu:rounded-panel group-data-[viewport=false]/navigation-menu:bg-popover group-data-[viewport=false]/navigation-menu:text-fg group-data-[viewport=false]/navigation-menu:shadow-overlay",
        className,
      )}
      {...props}
    />
  );
}

function NavigationMenuViewport({
  className,
  ...props
}: React.ComponentProps<typeof NavigationMenuPrimitive.Viewport>) {
  return (
    <div
      data-slot="navigation-menu-viewport-position"
      className="absolute inset-x-0 top-full isolate z-popover flex justify-center"
    >
      <NavigationMenuPrimitive.Viewport
        data-slot="navigation-menu-viewport"
        className={cn(
          "relative mt-2 h-(--radix-navigation-menu-viewport-height) w-full origin-top overflow-hidden rounded-panel bg-popover text-fg shadow-overlay transition-[opacity,scale] duration-standard ease-standard starting:scale-95 starting:opacity-0 motion-reduce:transition-none md:w-(--radix-navigation-menu-viewport-width)",
          className,
        )}
        {...props}
      />
    </div>
  );
}

const navigationMenuLinkVariants = cva("", {
  variants: {
    variant: {
      default:
        "flex items-center gap-icon-gap rounded-sm px-2 py-1 type-body-sm text-fg-muted transition-colors hover:bg-surface-strong hover:text-fg data-[active]:text-brand-text motion-reduce:transition-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-icon-sm",
      // a top-level link that sits in the list beside the triggers
      trigger: "",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

function NavigationMenuLink({
  className,
  variant,
  ...props
}: React.ComponentProps<typeof NavigationMenuPrimitive.Link> &
  VariantProps<typeof navigationMenuLinkVariants>) {
  const menu = React.useContext(NavigationMenuContext);

  return (
    <NavigationMenuPrimitive.Link
      data-slot="navigation-menu-link"
      className={cn(
        variant === "trigger"
          ? navigationMenuTriggerStyle({ variant: menu.variant })
          : navigationMenuLinkVariants({ variant }),
        className,
      )}
      {...props}
    />
  );
}

function NavigationMenuIndicator({
  className,
  ...props
}: React.ComponentProps<typeof NavigationMenuPrimitive.Indicator>) {
  return (
    <NavigationMenuPrimitive.Indicator
      data-slot="navigation-menu-indicator"
      className={cn("top-full z-1 flex h-2 items-end justify-center overflow-hidden", className)}
      {...props}
    >
      <div className="relative top-1/2 size-2 rotate-45 rounded-tl-xs bg-popover" />
    </NavigationMenuPrimitive.Indicator>
  );
}

export {
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuContent,
  NavigationMenuTrigger,
  NavigationMenuLink,
  NavigationMenuIndicator,
  NavigationMenuViewport,
  navigationMenuTriggerStyle,
  navigationMenuLinkVariants,
};
