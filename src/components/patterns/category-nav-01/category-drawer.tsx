"use client";

import * as React from "react";
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, MenuIcon, XIcon } from "@worldstreet/icons";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import type { CategoryNavItem, CategoryNavLink } from "@/components/patterns/category-nav-01/category-nav";
import { artClass } from "@/components/patterns/category-nav-01/art-class";
import { TileArt } from "@/components/patterns/category-nav-01/tile-art";
import { cn } from "@/lib/utils";
import { t } from '@/shared/i18n';

// links shown under a heading before "More"
const FIRST = 5;

const ROW =
  "flex w-full items-center gap-stack-sm rounded-control px-stack-sm text-start text-fg transition-colors hover:bg-surface-hover focus-ring-inset motion-reduce:transition-none";

const Chevron = () => <ChevronRightIcon aria-hidden className="ms-auto size-glyph-sm shrink-0 text-fg-muted rtl:-scale-x-100" />;

// the phone menu: every category as a picture row, then one screen per category
function CategoryDrawer({
  items,
  menus = [],
  accountLinks = [],
  label = "Categories",
  trigger,
  footer,
}: {
  items: CategoryNavItem[];
  menus?: CategoryNavItem[];
  accountLinks?: CategoryNavLink[];
  label?: string;
  trigger?: React.ReactNode;
  // under the account links on the first screen, for example a language and currency control
  footer?: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(false);
  const [active, setActive] = React.useState<CategoryNavItem | null>(null);
  const [expanded, setExpanded] = React.useState<Set<string>>(new Set());
  const backButton = React.useRef<HTMLButtonElement>(null);
  const rows = React.useRef(new Map<string, HTMLButtonElement>());
  const returnTo = React.useRef<string | null>(null);

  const show = (next: boolean) => {
    if (next) {
      setActive(null);
      returnTo.current = null;
    }
    setOpen(next);
  };

  // moving between the list and a category hands focus to the control that undoes it
  React.useEffect(() => {
    if (active) backButton.current?.focus();
    else if (returnTo.current) rows.current.get(returnTo.current)?.focus();
  }, [active]);

  const enter = (item: CategoryNavItem) => {
    returnTo.current = item.label;
    setExpanded(new Set());
    setActive(item);
  };

  const opener = (item: CategoryNavItem, className: string, children: React.ReactNode) =>
    item.groups?.length || item.tiles?.length ? (
      <button
        ref={(el) => {
          if (el) rows.current.set(item.label, el);
          else rows.current.delete(item.label);
        }}
        type="button"
        onClick={() => enter(item)}
        className={cn(ROW, "cursor-pointer", className)}
      >
        {children}
        <Chevron />
      </button>
    ) : (
      <a href={item.href} className={cn(ROW, className)}>
        {children}
        <Chevron />
      </a>
    );

  return (
    <Sheet open={open} onOpenChange={show}>
      <SheetTrigger asChild>
        {trigger ?? (
          <Button variant="ghost">
            <MenuIcon />
            {label}
          </Button>
        )}
      </SheetTrigger>

      <SheetContent
        side={document.documentElement.dir === "rtl" ? "right" : "left"}
        aria-describedby={undefined}
        showCloseButton={false}
        className="w-11/12 gap-0 bg-canvas sm:max-w-sm"
      >
        <div className="flex h-header shrink-0 items-center gap-stack-xs px-stack-xs">
          {active ? (
            <Button
              ref={backButton}
              variant="ghost"
              size="icon"
              aria-label={t("Back to all categories")}
              onClick={() => setActive(null)}
            >
              <ChevronLeftIcon className="rtl:-scale-x-100" />
            </Button>
          ) : (
            <span aria-hidden className="size-control-md shrink-0" />
          )}
          <SheetTitle className={cn("min-w-0 flex-1 truncate text-center", !active && "sr-only")}>
            {active?.label ?? label}
          </SheetTitle>
          {!active && <span aria-hidden className="flex-1" />}
          <SheetClose asChild>
            <Button variant="ghost" size="icon" aria-label={t("Close")}>
              <XIcon />
            </Button>
          </SheetClose>
        </div>

        {/* keyed so each screen starts at its top */}
        <ScrollArea key={active?.label ?? ""} className="flex-1">
          {active ? (
            <div className="flex flex-col gap-stack-md pb-stack-lg transition-[opacity,translate] duration-standard ease-standard starting:translate-x-4 starting:opacity-0 motion-reduce:transition-none">
              {active.image && (
                <img src={active.image.src} alt="" className={cn("h-32 w-full", artClass(active.image.src))} />
              )}
              <a href={active.href} className={cn(ROW, "mx-stack-xs h-control-lg w-auto type-label text-brand-text")}>
                {t("All {name}", { name: active.label })}
                <Chevron />
              </a>
              {Boolean(active.tiles?.length) && (
                <ul className="grid grid-cols-3 gap-stack-xs px-stack-sm">
                  {active.tiles?.map((tile) => (
                    <li key={tile.href} className="min-w-0">
                      <a href={tile.href} className="flex flex-col gap-stack-xs rounded-card type-body-sm text-fg">
                        <TileArt tile={tile} />
                        {tile.label}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
              {active.groups?.map((group) => {
                const all = expanded.has(group.title);
                const shown = all ? group.links : group.links.slice(0, FIRST);
                return (
                  <section key={group.title} aria-label={group.title} className="flex flex-col px-stack-xs">
                    <h3 className="px-stack-sm pb-stack-xs type-heading-4 text-fg">{group.title}</h3>
                    <ul>
                      {shown.map((link) => (
                        <li key={link.label}>
                          <a href={link.href} className={cn(ROW, "h-control-lg type-body-sm")}>
                            {link.label}
                            <Chevron />
                          </a>
                        </li>
                      ))}
                    </ul>
                    {group.links.length > FIRST && (
                      <button
                        type="button"
                        aria-expanded={all}
                        onClick={() =>
                          setExpanded((current) => {
                            const next = new Set(current);
                            if (!next.delete(group.title)) next.add(group.title);
                            return next;
                          })
                        }
                        className={cn(ROW, "h-control-lg cursor-pointer type-label")}
                      >
                        <ChevronDownIcon aria-hidden className={cn("size-glyph-sm", all && "rotate-180")} />
                        {all ? t("Show fewer") : t("More categories")}
                      </button>
                    )}
                  </section>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col gap-stack-lg px-stack-xs pb-stack-lg">
              <ul className="flex flex-col gap-stack-xs">
                {items.map((item) => (
                  <li key={item.label}>
                    {opener(
                      item,
                      "py-1 type-body",
                      <>
                        {item.image && (
                          <img src={item.image.src} alt="" loading="lazy" className={cn("size-16 shrink-0 rounded-control", artClass(item.image.src))} />
                        )}
                        {item.label}
                      </>,
                    )}
                  </li>
                ))}
              </ul>
              {menus.length > 0 && (
                <ul className="flex flex-col">
                  {menus.map((item) => (
                    <li key={item.label}>
                      {opener(
                        item,
                        "h-control-lg type-label text-brand-text [&>svg:first-child]:size-icon-md",
                        <>
                          {item.icon}
                          {item.label}
                        </>,
                      )}
                    </li>
                  ))}
                </ul>
              )}
              {accountLinks.length > 0 && (
                <ul className="flex flex-col">
                  {accountLinks.map((link) => (
                    <li key={link.label}>
                      <a href={link.href} className={cn(ROW, "h-control-lg type-label [&>svg:first-child]:size-icon-md")}>
                        {link.icon}
                        {link.label}
                        <Chevron />
                      </a>
                    </li>
                  ))}
                </ul>
              )}
              {footer}
            </div>
          )}
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}

export { CategoryDrawer };
