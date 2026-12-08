"use client";

import * as React from "react";
import { t } from "@/shared/i18n";
import { ChevronDownIcon, GlobeIcon } from "@worldstreet/icons";
import { Popover as PopoverPrimitive } from "radix-ui";
import { Button } from "@/components/ui/button";
import { CurrencySwitcher } from "@/components/ui/currency-switcher";
import type { CurrencyCode } from "@/components/ui/currency-symbol";
import { LanguageSwitcher } from "@/components/ui/language-switcher";
import { LANGUAGES, type LanguageCode } from "@/components/ui/language-symbol";
import { LocationSwitcher, type Location, type Place } from "@/components/ui/location-switcher";
import { LOCATIONS } from "@/components/ui/locations";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useIsMobile } from "@/lib/use-media-query";
import { cn } from "@/lib/utils";

type RegionSection = "location" | "language" | "currency";

type RegionSwitcherProps = Omit<React.ComponentProps<typeof Button>, "children" | "value" | "defaultValue"> & {
  sections?: RegionSection[];
  trigger?: "pill" | "bar" | "icon";
  align?: "start" | "center" | "end";
  experience?: "app" | "website";
  location?: Location | null;
  onLocationChange?: (location: Location) => void;
  locations?: Place[];
  onDetect?: () => Promise<Location>;
  language?: LanguageCode;
  onLanguageChange?: (code: LanguageCode) => void;
  languages?: LanguageCode[];
  currency?: CurrencyCode;
  onCurrencyChange?: (code: CurrencyCode) => void;
  currencies?: CurrencyCode[];
  currencyNote?: React.ReactNode;
};

const TITLE = t("Region and language");

function RegionSwitcher({
  sections = ["location", "language", "currency"],
  trigger = "pill",
  align = "end",
  experience = "app",
  location,
  onLocationChange,
  locations = LOCATIONS,
  onDetect,
  language,
  onLanguageChange,
  languages,
  currency,
  onCurrencyChange,
  currencies,
  currencyNote,
  className,
  ...props
}: RegionSwitcherProps) {
  const isMobile = useIsMobile();
  const [ownLocation, setOwnLocation] = React.useState<Location | null>(null);
  const [ownLanguage, setOwnLanguage] = React.useState<LanguageCode>("en");
  const [ownCurrency, setOwnCurrency] = React.useState<CurrencyCode>("NGN");
  const place = location !== undefined ? location : ownLocation;
  const lang = language ?? ownLanguage;
  const money = currency ?? ownCurrency;

  const country = locations.find((p) => p.code === place?.country);
  const parts = sections.flatMap((section) => {
    if (section === "language") return [LANGUAGES[lang].symbol];
    if (section === "currency") return [money];
    return country ? [place?.area ?? country.name] : [];
  });
  const summary = parts.join(" · ");
  const name = summary ? `${TITLE}: ${parts.join(", ")}` : TITLE;

  const button = (
    <Button
      data-slot="region-switcher"
      variant={trigger === "pill" ? "secondary" : "ghost"}
      size={trigger === "pill" ? "default" : "sm"}
      aria-label={name}
      title={trigger === "icon" ? name : undefined}
      className={cn(
        "max-w-full",
        trigger === "pill" && "px-control-x-sm",
        trigger === "bar" && "px-2",
        trigger === "icon" && "min-w-control-sm rounded-control px-2",
        className,
      )}
      {...props}
    >
      <GlobeIcon aria-hidden />
      {trigger !== "icon" && (
        <>
          <span className="truncate">{summary || TITLE}</span>
          <ChevronDownIcon aria-hidden className="size-glyph-xs text-fg-muted" />
        </>
      )}
    </Button>
  );

  const rows = (
    <div className="flex flex-col gap-1 p-2">
      {sections.map((section) => {
        if (section === "location") {
          return (
            <LocationSwitcher
              key={section}
              trigger="row"
              experience={experience}
              align="start"
              value={place}
              locations={locations}
              onDetect={onDetect}
              onValueChange={(next) => {
                setOwnLocation(next);
                onLocationChange?.(next);
              }}
            />
          );
        }
        if (section === "language") {
          return (
            <LanguageSwitcher
              key={section}
              trigger="row"
              experience={experience}
              align="start"
              value={lang}
              languages={languages}
              onValueChange={(next) => {
                setOwnLanguage(next);
                onLanguageChange?.(next);
              }}
            />
          );
        }
        return (
          <CurrencySwitcher
            key={section}
            trigger="row"
            experience={experience}
            align="start"
            value={money}
            currencies={currencies}
            note={currencyNote}
            onValueChange={(next) => {
              setOwnCurrency(next);
              onCurrencyChange?.(next);
            }}
          />
        );
      })}
    </div>
  );

  if (isMobile && experience === "app") {
    return (
      <Sheet>
        <SheetTrigger asChild>{button}</SheetTrigger>
        <SheetContent side="bottom" aria-describedby={undefined} className="max-h-[85svh]">
          <SheetHeader>
            <SheetTitle>{TITLE}</SheetTitle>
          </SheetHeader>
          <div className="pb-[env(safe-area-inset-bottom)]">{rows}</div>
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <PopoverPrimitive.Root>
      <PopoverPrimitive.Trigger asChild>{button}</PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          data-slot="region-switcher-content"
          aria-label={TITLE}
          align={align}
          sideOffset={8}
          collisionPadding={8}
          className="z-popover w-72 max-w-(--radix-popover-content-available-width) origin-(--radix-popover-content-transform-origin) rounded-panel liquid-glass text-fg transition-[opacity,scale] duration-fast ease-standard starting:scale-95 starting:opacity-0 motion-reduce:transition-none"
        >
          <p aria-hidden className="px-4 pt-3 type-label text-fg">
            {TITLE}
          </p>
          {rows}
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}

export { RegionSwitcher, type RegionSection, type RegionSwitcherProps };
