"use client";

import * as React from "react";
import { ArrowRightIcon, ChevronDownIcon, ChevronRightIcon, MenuIcon } from "@worldstreet/icons";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { CategoryDrawer } from "@/components/patterns/category-nav-01/category-drawer";
import { TileArt, type CategoryNavTile } from "@/components/patterns/category-nav-01/tile-art";
import { artClass } from "@/components/patterns/category-nav-01/art-class";
import { cn } from "@/lib/utils";
import { t } from '@/shared/i18n';

type CategoryNavLink = { label: string; href: string; icon?: React.ReactNode };

type CategoryNavGroup = { title: string; href?: string; links: CategoryNavLink[] };

type CategoryNavItem = {
  tiles?: CategoryNavTile[];
  // on the bar's item, for example to drop a shortcut on narrower screens
  className?: string;
  label: string;
  href: string;
  icon?: React.ReactNode;
  image?: { src: string; alt: string };
  groups?: CategoryNavGroup[];
};

// how long the mouse rests on a category before the panel follows, so a diagonal move doesn't switch it
const HOVER_INTENT = 200;

// links shown under a subcategory before "More"
const FIRST = 5;

const TRIGGER = "h-control-lg text-fg data-[state=open]:after:opacity-100 focus-ring-inset";

const CONTENT = "border-t border-line-subtle p-0 md:static md:w-full";

// floating layer, so hover is surface-strong
const ROW =
  "flex w-full items-center gap-stack-sm rounded-control px-stack-sm py-0 text-start type-body-sm text-fg transition-colors hover:bg-surface-strong hover:text-fg focus-ring-inset motion-reduce:transition-none";

// tighter for a mouse so more fits, taller under a finger
const ROW_HEIGHT = "h-control-md pointer-coarse:h-control-lg";

// a fixed height keeps the panel still while its contents change
const PANEL = "mx-auto flex h-176 max-h-[calc(100svh-14rem)] max-w-page px-gutter py-card-sm";

function PanelLink({ className, ...props }: React.ComponentProps<typeof NavigationMenuLink>) {
  return <NavigationMenuLink className={cn(ROW, ROW_HEIGHT, className)} {...props} />;
}

// a click goes to the category; resting, focusing or tapping shows what is inside it
function RailLink({
  item,
  selected,
  controls,
  onPreview,
  onEnter,
}: {
  item: CategoryNavItem;
  selected: boolean;
  controls: string;
  onPreview: () => void;
  // moves focus into the panel
  onEnter: () => void;
}) {
  const timer = React.useRef<number | undefined>(undefined);
  const pointer = React.useRef("");
  const held = React.useRef(false);
  const cancel = () => window.clearTimeout(timer.current);
  React.useEffect(() => cancel, []);

  const opens = Boolean(item.groups?.length || item.tiles?.length);

  return (
    <NavigationMenuLink
      href={item.href}
      aria-expanded={opens ? selected : undefined}
      aria-controls={opens ? controls : undefined}
      onPointerEnter={(event) => {
        if (event.pointerType !== "mouse") return;
        cancel();
        timer.current = window.setTimeout(onPreview, HOVER_INTENT);
      }}
      onPointerLeave={cancel}
      onPointerDown={(event) => {
        pointer.current = event.pointerType;
      }}
      onFocus={onPreview}
      onClick={(event) => {
        cancel();
        // a finger can't hover, so a tap only shows the panel; "See all" goes to the category
        held.current = opens && event.detail !== 0 && pointer.current !== "" && pointer.current !== "mouse";
        if (!held.current) return;
        event.preventDefault();
        onPreview();
      }}
      // radix closes the menu on any link click unless this is cancelled
      onSelect={(event) => {
        if (held.current) event.preventDefault();
      }}
      onKeyDown={(event) => {
        if (event.key !== "ArrowRight" || !opens) return;
        onEnter();
      }}
      className={cn(ROW, ROW_HEIGHT, "px-1", selected && "bg-brand-bg-subtle")}
    >
      {item.image ? (
        <img src={item.image.src} alt="" loading="lazy" className={cn("size-8 shrink-0 rounded-sm", artClass(item.image.src))} />
      ) : (
        // kept when empty, so every name starts on the same line
        <span className="grid size-8 shrink-0 place-items-center">{item.icon}</span>
      )}
      <span className="truncate">{item.label}</span>
      {opens && (
        <ChevronRightIcon
          aria-hidden
          className={cn("ms-auto size-glyph-sm shrink-0 rtl:-scale-x-100", selected ? "text-brand-text" : "text-fg-muted")}
        />
      )}
    </NavigationMenuLink>
  );
}

// categories, subcategories and links whose name holds the query, each with where it sits
function findCategories(items: CategoryNavItem[], query: string) {
  const term = query.trim().toLowerCase();
  if (!term) return [];
  const has = (text: string) => text.toLowerCase().includes(term);
  const matches = items.flatMap((item) => [
    ...(has(item.label) ? [{ label: item.label, path: "Category", href: item.href }] : []),
    ...(item.groups ?? []).flatMap((g) => [
      ...(has(g.title) ? [{ label: g.title, path: item.label, href: g.href ?? item.href }] : []),
      ...g.links
        .filter((link) => has(link.label))
        .map((link) => ({ label: link.label, path: `${item.label} / ${g.title}`, href: link.href })),
    ]),
  ]);
  // names that start with the query come first
  const rank = (label: string) => (label.toLowerCase().startsWith(term) ? 0 : 1);
  return matches.sort((a, b) => rank(a.label) - rank(b.label));
}

// every category on the left, everything inside the chosen one on the right
function CategoryPanel({
  items,
  label,
  allHref,
}: {
  items: CategoryNavItem[];
  label: string;
  allHref?: string;
}) {
  const id = React.useId();
  const [category, setCategory] = React.useState<string | null>(null);
  const rail = React.useRef<HTMLDivElement>(null);
  const panel = React.useRef<HTMLDivElement>(null);

  // something is always chosen, so the panel never opens empty
  const current =
    items.find((item) => item.label === category) ?? items.find((item) => item.groups?.length || item.tiles?.length) ?? items[0];

  return (
    <div className={PANEL}>
      <div
        ref={rail}
        // captured so radix's own arrow handling stands down
        onKeyDownCapture={(event) => {
          if (event.key === "ArrowRight") event.preventDefault();
        }}
        className="flex w-64 shrink-0 flex-col lg:w-72"
      >
        <ScrollArea type="auto" className="flex-1">
          <ul aria-label={label} className="flex flex-col gap-1 pe-stack-sm">
            {items.map((item) => (
              <li key={item.label}>
                <RailLink
                  item={item}
                  selected={item === current}
                  controls={id}
                  onPreview={() => setCategory(item.label)}
                  // focusing the row already put its links in the panel
                  onEnter={() => panel.current?.querySelector<HTMLElement>("section a")?.focus()}
                />
              </li>
            ))}
          </ul>
        </ScrollArea>
        {allHref && (
          <div className="shrink-0 pt-stack-sm pe-stack-sm">
            <PanelLink href={allHref} className="type-label text-brand-text">
              {t("All categories")}
              <ArrowRightIcon aria-hidden className="rtl:-scale-x-100" />
            </PanelLink>
          </div>
        )}
      </div>

      <div
        ref={panel}
        id={id}
        onKeyDownCapture={(event) => {
          if (event.key !== "ArrowLeft") return;
          event.preventDefault();
          rail.current?.querySelector<HTMLElement>('[aria-expanded="true"]')?.focus();
        }}
        className="@container flex min-w-0 flex-1 flex-col border-s border-line-subtle ps-stack-sm"
      >
        {current && (
          <>
            <div className="mb-stack-sm flex shrink-0 items-center justify-between gap-stack-sm px-stack-sm">
              <h3 className="truncate type-heading-3 text-fg">{current.label}</h3>
              <NavigationMenuLink
                href={current.href}
                aria-label={`${t("See all")} ${current.label}`}
                className="h-control-md shrink-0 rounded-pill type-label text-brand-text"
              >
                {t("See all")}
                <ArrowRightIcon aria-hidden className="rtl:-scale-x-100" />
              </NavigationMenuLink>
            </div>
            <ScrollArea key={current.label} type="auto" className="flex-1">
              {Boolean(current.tiles?.length) && (
                <section aria-label={current.label} className="mb-stack-md pe-stack-sm">
                  <ul className="grid grid-cols-3 gap-stack-xs @xl:grid-cols-5 @3xl:grid-cols-7">
                    {current.tiles?.map((tile) => (
                      <li key={tile.href} className="min-w-0">
                        <NavigationMenuLink href={tile.href} className="flex h-full flex-col items-stretch justify-start gap-stack-xs rounded-card p-1 type-body-sm text-fg hover:bg-surface-strong focus-ring-inset">
                          <TileArt tile={tile} />
                          <span className="px-1">{tile.label}</span>
                        </NavigationMenuLink>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              <div className="grid grid-cols-2 items-start gap-x-stack-sm gap-y-stack-md pe-stack-sm @2xl:grid-cols-3 @4xl:grid-cols-4">
                {current.groups?.map((g) => (
                  <LinkGroup
                    key={g.title}
                    title={g.title}
                    href={g.href}
                    links={g.href ? g.links.slice(0, FIRST) : g.links}
                    more={Boolean(g.href) && g.links.length > FIRST}
                  />
                ))}
              </div>
            </ScrollArea>
          </>
        )}
      </div>
    </div>
  );
}

function LinkGroup({
  title,
  href,
  links,
  more = false,
}: {
  title: string;
  href?: string;
  links: CategoryNavLink[];
  more?: boolean;
}) {
  const id = React.useId();

  return (
    <section aria-labelledby={id} className="flex min-w-0 flex-col">
      <h4 id={id} className="type-label font-semibold text-fg">
        {href ? (
          <PanelLink href={href} className="type-label font-semibold">
            <span className="truncate">{title}</span>
          </PanelLink>
        ) : (
          <span className={cn("flex items-center px-stack-sm", ROW_HEIGHT)}>{title}</span>
        )}
      </h4>
      <ul>
        {links.map((link) => (
          <li key={link.label}>
            <PanelLink href={link.href}>
              <span className="truncate">{link.label}</span>
            </PanelLink>
          </li>
        ))}
        {more && href && (
          <li>
            <PanelLink href={href} aria-label={`${t("More")} ${title}`} className="type-label text-brand-text">
              {t("More")}
              <ArrowRightIcon aria-hidden className="rtl:-scale-x-100" />
            </PanelLink>
          </li>
        )}
      </ul>
    </section>
  );
}

// the other menus are short, so all their groups show at once
function MenuPanel({ item }: { item: CategoryNavItem }) {
  return (
    <div className="mx-auto flex max-w-page flex-col px-gutter py-card-sm">
      <div className="mb-stack-sm border-b border-line-subtle pb-stack-sm">
        <PanelLink href={item.href} className="w-fit type-label text-brand-text">
          {t("All {name}", { name: item.label })}
          <ArrowRightIcon aria-hidden className="rtl:-scale-x-100" />
        </PanelLink>
      </div>
      <div className="grid grid-cols-3 gap-x-stack-md gap-y-stack-lg lg:grid-cols-4">
        {item.groups?.map((g) => (
          <LinkGroup key={g.title} title={g.title} links={g.links} />
        ))}
      </div>
    </div>
  );
}

function CategoryNav({
  items,
  menus = [],
  links = [],
  accountLinks,
  end,
  label = "Categories",
  allHref,
  isActive,
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  items: CategoryNavItem[];
  menus?: CategoryNavItem[];
  // short service links on the right, from 1024px
  links?: CategoryNavLink[];
  // only listed in the phone menu
  accountLinks?: CategoryNavLink[];
  // sits after the links, for example a location or language control
  end?: React.ReactNode;
  label?: string;
  // a pinned link under the list to a page with every category
  allHref?: string;
  // marks the bar's link for the page being viewed (aria-current, and the line variant's underline)
  isActive?: (href: string) => boolean;
}) {
  const [openPanel, setOpenPanel] = React.useState("");
  const trigger = (text: string) => (
    <NavigationMenuTrigger className={TRIGGER}>
      {text}
      <ChevronDownIcon
        aria-hidden
        className="size-glyph-sm transition-transform duration-standard group-data-[state=open]:rotate-180 motion-reduce:transition-none"
      />
    </NavigationMenuTrigger>
  );

  return (
    <div data-slot="category-nav" className={className} {...props}>
      <div className="px-gutter py-1 md:hidden">
        <CategoryDrawer items={items} menus={menus} accountLinks={accountLinks} label={label} />
      </div>

      <div className="hidden md:block">
        {/* the root spans the window so the panel under it can too */}
        <NavigationMenu
          variant="line"
          openOnClick
          value={openPanel}
          onValueChange={setOpenPanel}
          aria-label={label}
          className="block w-full max-w-none"
          viewportClassName="mt-0 w-full rounded-none bg-popover starting:scale-100 md:w-full"
        >
          <div className="mx-auto flex max-w-page items-center gap-stack-md px-gutter">
            <NavigationMenuList className="justify-start gap-stack-md">
              <NavigationMenuItem value={label}>
                <NavigationMenuTrigger className={TRIGGER}>
                  <MenuIcon aria-hidden />
                  {label}
                </NavigationMenuTrigger>
                <NavigationMenuContent className={CONTENT}>
                  <CategoryPanel items={items} label={label} allHref={allHref} />
                </NavigationMenuContent>
              </NavigationMenuItem>
              {menus.map((item) => (
                <NavigationMenuItem key={item.label} value={item.label} className={item.className}>
                  {item.groups?.length ? (
                    <>
                      {trigger(item.label)}
                      <NavigationMenuContent className={CONTENT}>
                        <MenuPanel item={item} />
                      </NavigationMenuContent>
                    </>
                  ) : (
                    <NavigationMenuLink
                      href={item.href}
                      variant="trigger"
                      active={isActive?.(item.href)}
                      aria-current={isActive?.(item.href) ? "page" : undefined}
                      className={TRIGGER}
                    >
                      {item.label}
                    </NavigationMenuLink>
                  )}
                </NavigationMenuItem>
              ))}
            </NavigationMenuList>
            <span className="flex-1" />
            {links.length > 0 && (
              <ul className="hidden items-center gap-stack-md lg:flex">
                {links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      aria-current={isActive?.(link.href) ? "page" : undefined}
                      className="rounded-xs type-body-sm whitespace-nowrap text-fg hover:underline"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
            {end}
          </div>
        </NavigationMenu>
      </div>
    </div>
  );
}

export {
  CategoryNav,
  findCategories,
  type CategoryNavItem,
  type CategoryNavGroup,
  type CategoryNavLink,
};
