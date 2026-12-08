"use client";

import * as React from "react";
import { t } from "@/shared/i18n";
import { ArrowLeftIcon, ChevronRightIcon, LocateFixedIcon, MapPinIcon } from "@worldstreet/icons";
import { Button } from "@/components/ui/button";
import { FLAGS, type Region } from "@/components/ui/flags";
import { LOCATIONS, type Place } from "@/components/ui/locations";
import {
  PreferenceSwitcher,
  type PreferenceOption,
  type PreferenceSwitcherProps,
} from "@/components/ui/preference-switcher";

type Location = { country: string; area?: string };

type LocationSwitcherProps = Pick<
  PreferenceSwitcherProps,
  "note" | "trigger" | "align" | "experience" | "disabled" | "className"
> & {
  value?: Location | null;
  defaultValue?: Location | null;
  onValueChange?: (location: Location) => void;
  locations?: Place[];
  onDetect?: () => Promise<Location>;
  label?: string;
  prefix?: string;
  placeholder?: string;
};

type Detection = "idle" | "locating" | "denied" | "failed" | "unsupported";

const PROBLEMS: Partial<Record<Detection, string>> = {
  denied: t("Location access is blocked. Allow it in your browser settings, or pick from the list."),
  failed: t("We could not find your location. Try again, or pick from the list."),
  unsupported: t("We do not serve your location yet. Pick from the list."),
};

function PlaceMark({ code }: { code: string }) {
  const Flag = code in FLAGS ? FLAGS[code as Region] : null;
  return (
    <span
      aria-hidden
      className="inline-grid size-control-sm shrink-0 place-items-center overflow-hidden rounded-full bg-surface-hover type-label-sm text-fg"
    >
      {Flag ? <Flag preserveAspectRatio="xMidYMid slice" className="size-full" /> : code}
    </span>
  );
}

const keyOf = (location: Location) => (location.area ? `${location.country}/${location.area}` : location.country);

function LocationSwitcher({
  value,
  defaultValue = null,
  onValueChange,
  locations = LOCATIONS,
  onDetect,
  label = t("Location"),
  prefix,
  placeholder = t("Choose location"),
  ...props
}: LocationSwitcherProps) {
  const [own, setOwn] = React.useState(defaultValue);
  const current = value !== undefined ? value : own;
  const [open, setOpen] = React.useState(false);
  const [step, setStep] = React.useState<string | null>(null);
  const [detection, setDetection] = React.useState<Detection>("idle");
  const request = React.useRef(0);

  // a single country with areas has nothing to pick at the first step
  const only = locations.length === 1 && locations[0].areas ? locations[0] : null;
  const place = only ?? locations.find((p) => p.code === step);
  const chosen = locations.find((p) => p.code === current?.country);
  const text = chosen ? (current?.area ? `${current.area}, ${chosen.name}` : chosen.name) : placeholder;

  // the button has room for one name; the accessible name keeps both
  const short = chosen ? (current?.area ?? chosen.name) : placeholder;

  const changeOpen = (next: boolean) => {
    setOpen(next);
    if (next) return;
    request.current += 1;
    setStep(null);
    setDetection("idle");
  };

  const commit = (location: Location) => {
    request.current += 1;
    setOwn(location);
    if (!current || keyOf(location) !== keyOf(current)) onValueChange?.(location);
  };

  const detect = async () => {
    if (!onDetect || detection === "locating") return;
    const id = ++request.current;
    setDetection("locating");
    try {
      const found = await onDetect();
      // a later choice or a closed panel wins over a slow lookup
      if (id !== request.current) return;
      if (!locations.some((p) => p.code === found.country)) return setDetection("unsupported");
      commit(found);
      changeOpen(false);
    } catch (error) {
      if (id !== request.current) return;
      setDetection((error as { code?: number } | null)?.code === 1 ? "denied" : "failed");
    }
  };

  const areaOption = (country: Place, area: string, searchOnly = false): PreferenceOption => ({
    value: `${country.code}/${area}`,
    label: area,
    description: country.name,
    searchText: area,
    searchOnly,
    mark: <PlaceMark code={country.code} />,
  });

  const options: PreferenceOption[] = place
    ? [
        {
          value: place.code,
          label: t("All of {name}", { name: place.name }),
          description: t("Whole country"),
          mark: <PlaceMark code={place.code} />,
        },
        ...(place.areas ?? []).map((area) => areaOption(place, area)),
      ]
    : [
        ...locations.map((p): PreferenceOption => ({
          value: p.areas ? `${p.code}/` : p.code,
          label: p.name,
          description: current?.country === p.code && current.area ? current.area : p.areas ? t("Choose an area") : "",
          searchText: `${p.name} ${p.code}`,
          current: current?.country === p.code,
          trailing: p.areas && <ChevronRightIcon aria-hidden className="size-glyph-sm shrink-0 text-fg-muted" />,
          mark: <PlaceMark code={p.code} />,
        })),
        ...locations.flatMap((p) => (p.areas ?? []).map((area) => areaOption(p, area, true))),
      ];

  const above = place
    ? !only && (
        <Button data-option variant="ghost" size="sm" onClick={() => setStep(null)} className="hover:bg-surface-strong">
          <ArrowLeftIcon className="rtl:-scale-x-100" />
          {t("All countries")}
        </Button>
      )
    : null;

  return (
    <PreferenceSwitcher
      title={label}
      searchLabel={place ? t("Search {name}", { name: place.name }) : t("Search locations")}
      options={options}
      value={current ? keyOf(current) : ""}
      valueLabel={text}
      glyph={<MapPinIcon aria-hidden />}
      triggerText={
        prefix && chosen ? (
          <>
            <span className="text-fg-muted">{prefix} </span>
            {short}
          </>
        ) : (
          short
        )
      }
      open={open}
      onOpenChange={changeOpen}
      viewKey={place?.code ?? "countries"}
      onSelect={(next) => {
        // a trailing slash marks a country that opens its areas
        if (next.endsWith("/")) {
          setStep(next.slice(0, -1));
          return false;
        }
        const [country, area] = next.split("/");
        commit(area ? { country, area } : { country });
      }}
      above={
        <>
          {above}
          {onDetect && (!place || only) && (
            <Button
              data-option
              variant="ghost"
              size="sm"
              onClick={detect}
              aria-disabled={detection === "locating"}
              className="w-full justify-start hover:bg-surface-strong"
            >
              <LocateFixedIcon />
              {detection === "locating" ? t("Finding your location…") : t("Use my current location")}
            </Button>
          )}
          {PROBLEMS[detection] && (
            <p role="alert" className="px-2 py-1 type-caption text-error-text">
              {PROBLEMS[detection]}
            </p>
          )}
        </>
      }
      {...props}
    />
  );
}

export { LocationSwitcher, type Location, type LocationSwitcherProps, type Place };
