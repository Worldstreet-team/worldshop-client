"use client";

import * as React from "react";
import { t } from "@/shared/i18n";
import { CheckIcon, ChevronDownIcon, ChevronRightIcon } from "@worldstreet/icons";
import { Popover as PopoverPrimitive } from "radix-ui";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { SearchInput } from "@/components/ui/search-input";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useIsMobile } from "@/lib/use-media-query";
import { cn } from "@/lib/utils";

type PreferenceOption = {
  value: string;
  label: string;
  description: string;
  mark: React.ReactNode;
  keywords?: string;
  lang?: string;
  // replaces the label and description when searching
  searchText?: string;
  searchOnly?: boolean;
  current?: boolean;
  trailing?: React.ReactNode;
};

type TriggerStyle = "pill" | "bar" | "icon" | "row";

// a currency sign or language letters, standing where an icon would
function TextGlyph({ className, ...props }: React.ComponentProps<"span">) {
  return <span aria-hidden className={cn("grid min-w-5 shrink-0 place-items-center type-label", className)} {...props} />;
}

type PreferenceSwitcherProps = Omit<React.ComponentProps<typeof Button>, "value" | "defaultValue" | "children" | "onSelect"> & {
  title: string;
  searchLabel: string;
  options: PreferenceOption[];
  value: string;
  // return false to keep the panel open, such as when a choice opens a second step
  onSelect: (value: string) => boolean | void;
  triggerText: React.ReactNode;
  glyph: React.ReactNode;
  shortGlyph?: React.ReactNode;
  trigger?: TriggerStyle;
  valueLabel?: string;
  above?: React.ReactNode;
  viewKey?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  note?: React.ReactNode;
  align?: "start" | "center" | "end";
  experience?: "app" | "website";
};

const plain = (text: string) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

function PreferenceSwitcher({
  title,
  searchLabel,
  options,
  value,
  onSelect,
  triggerText,
  glyph,
  shortGlyph,
  trigger = "pill",
  valueLabel,
  above,
  viewKey,
  open: openProp,
  onOpenChange,
  note,
  align = "end",
  experience = "app",
  className,
  ...props
}: PreferenceSwitcherProps) {
  const isMobile = useIsMobile();
  const [ownOpen, setOwnOpen] = React.useState(false);
  const open = openProp ?? ownOpen;
  const [query, setQuery] = React.useState("");
  const rootRef = React.useRef<HTMLDivElement>(null);
  const selected = options.find((option) => option.value === value);
  const needle = plain(query.trim());
  const matches = options.filter((o) =>
    needle ? plain(o.searchText ?? `${o.label} ${o.description} ${o.keywords ?? ""}`).includes(needle) : !o.searchOnly,
  );
  const name = `${title}: ${valueLabel ?? selected?.label ?? value}`;

  const changeOpen = (next: boolean) => {
    setOwnOpen(next);
    onOpenChange?.(next);
    // cleared both ways, since a controlling parent can close the panel without coming through here
    setQuery("");
  };

  const choose = (next: string) => {
    if (onSelect(next) === false) setQuery("");
    else changeOpen(false);
  };

  const rows = () => Array.from(rootRef.current?.querySelectorAll<HTMLButtonElement>("[data-option]") ?? []);

  // a new step replaces the list under the focused row, so focus has to follow it
  const shownView = React.useRef(viewKey);
  React.useEffect(() => {
    if (shownView.current === viewKey) return;
    shownView.current = viewKey;
    rootRef.current?.querySelector<HTMLButtonElement>("[data-option]")?.focus();
  }, [viewKey]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    const items = rows();
    const index = items.indexOf(document.activeElement as HTMLButtonElement);
    const inSearch = event.target instanceof HTMLInputElement;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      items[Math.min(index + 1, items.length - 1)]?.focus();
    } else if (event.key === "ArrowUp" && !inSearch) {
      event.preventDefault();
      if (index > 0) items[index - 1].focus();
      else rootRef.current?.querySelector("input")?.focus();
    } else if (event.key === "Enter" && inSearch && query.trim() && matches[0]) {
      event.preventDefault();
      choose(matches[0].value);
    }
  };

  const button = (
    <Button
      data-slot="preference-switcher"
      data-trigger={trigger}
      variant={trigger === "pill" ? "secondary" : "ghost"}
      size={trigger === "pill" ? "default" : "sm"}
      aria-label={name}
      title={trigger === "icon" ? name : undefined}
      className={cn(
        "max-w-full",
        trigger === "pill" && "px-control-x-sm",
        trigger === "bar" && "px-2",
        trigger === "icon" && "min-w-control-sm rounded-control px-2",
        trigger === "row" && "h-control-lg w-full justify-start rounded-md px-3 hover:bg-surface-strong",
        className,
      )}
      {...props}
    >
      {trigger === "icon" ? (shortGlyph ?? glyph) : glyph}
      {trigger === "row" && (
        <>
          <span className="flex-1 text-start">{title}</span>
          <span lang={selected?.lang} className="truncate text-fg-muted">
            {triggerText}
          </span>
          <ChevronRightIcon aria-hidden className="size-glyph-sm text-fg-muted rtl:-scale-x-100" />
        </>
      )}
      {(trigger === "pill" || trigger === "bar") && (
        <>
          <span lang={selected?.lang} className="truncate">
            {triggerText}
          </span>
          <ChevronDownIcon aria-hidden className="size-glyph-xs text-fg-muted" />
        </>
      )}
    </Button>
  );

  const body = (
    <div ref={rootRef} onKeyDown={onKeyDown} className="flex min-h-0 flex-col gap-stack-xs">
      <div className="px-2 pt-2">
        <SearchInput
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label={searchLabel}
          placeholder={searchLabel}
          autoComplete="off"
        />
      </div>
      {above && <div className="px-2">{above}</div>}
      <ScrollArea key={viewKey} className="flex-1" viewportClassName="max-h-80 px-2 pb-2">
        <ul aria-label={title} className="flex flex-col gap-1">
          {matches.map((option) => {
            const current = option.current ?? option.value === value;
            return (
              <li key={option.value}>
                <button
                  type="button"
                  data-option
                  aria-current={current || undefined}
                  onClick={() => choose(option.value)}
                  className={cn(
                    "flex h-control-lg w-full cursor-pointer items-center gap-stack-sm rounded-md px-2 text-start transition-colors",
                    current ? "bg-brand-bg-subtle" : "hover:bg-surface-strong",
                  )}
                >
                  {option.mark}
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span lang={option.lang} className="truncate type-label text-fg">
                      {option.label}
                    </span>
                    <span className="truncate type-caption text-fg-muted">{option.description}</span>
                  </span>
                  {current && <CheckIcon aria-hidden className="size-glyph-sm shrink-0 text-fg" />}
                  {option.trailing}
                </button>
              </li>
            );
          })}
        </ul>
        {matches.length === 0 && (
          <p role="status" className="px-2 py-stack-md text-center type-body-sm text-fg-muted">
            {t("Nothing matches “{query}”", { query: query.trim() })}
          </p>
        )}
      </ScrollArea>
      {note && <p className="px-4 pb-3 type-caption text-fg-muted">{note}</p>}
    </div>
  );

  if (isMobile && experience === "app") {
    return (
      <Sheet open={open} onOpenChange={changeOpen}>
        <SheetTrigger asChild>{button}</SheetTrigger>
        <SheetContent
          side="bottom"
          aria-describedby={undefined}
          className="max-h-[85svh]"
          // focusing the search field would raise the keyboard over the list
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            const items = rows();
            (items.find((item) => item.hasAttribute("aria-current")) ?? items[0])?.focus();
          }}
        >
          <SheetHeader>
            <SheetTitle>{title}</SheetTitle>
          </SheetHeader>
          <div className="flex min-h-0 flex-col pb-[env(safe-area-inset-bottom)]">{body}</div>
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <PopoverPrimitive.Root open={open} onOpenChange={changeOpen}>
      <PopoverPrimitive.Trigger asChild>{button}</PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          data-slot="preference-switcher-content"
          aria-label={title}
          align={align}
          sideOffset={8}
          collisionPadding={8}
          className="z-popover flex max-h-(--radix-popover-content-available-height) w-72 max-w-(--radix-popover-content-available-width) origin-(--radix-popover-content-transform-origin) flex-col rounded-panel liquid-glass text-fg transition-[opacity,scale] duration-fast ease-standard starting:scale-95 starting:opacity-0 motion-reduce:transition-none"
        >
          <p aria-hidden className="px-4 pt-3 type-label text-fg">
            {title}
          </p>
          {body}
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}

export { PreferenceSwitcher, TextGlyph, type PreferenceOption, type PreferenceSwitcherProps, type TriggerStyle };
