"use client";

import * as React from "react";
import { Popover } from "radix-ui";
import { ChevronLeftIcon, ChevronRightIcon, HeartIcon, PlusIcon, StarIcon } from "@worldstreet/icons";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";
import { t } from '@/shared/i18n';

type ProductCardLayout =
  | "auto"
  | "small"
  | "medium"
  | "large"
  | "compact-row"
  | "wide-row";

// plain: no container. surface: a borderless filled card, only when the product has to read as one object.
type ProductCardAppearance = "plain" | "surface";

type ProductOption = {
  name: string;
  values: { value: string; label?: string; disabled?: boolean }[];
};

// the picked value for each option, keyed by its name
type ProductSelection = Record<string, string>;

type Slots = {
  root: string;
  body: string;
  media: string;
  details: string;
  extras: string;
};

const LAYOUTS: Record<ProductCardLayout, Slots> = {
  // stacked until the card is 512px wide, then a row with the photo on the left
  auto: {
    root: "@container",
    body: "flex-col @lg:flex-row @lg:items-start",
    media: "@lg:w-40 @xl:w-48",
    details: "pt-stack-sm @lg:pt-0 @lg:pl-card-sm",
    extras: "",
  },
  small: { root: "", body: "flex-col", media: "", details: "pt-stack-sm", extras: "hidden" },
  medium: { root: "", body: "flex-col", media: "", details: "pt-stack-sm", extras: "" },
  large: { root: "", body: "flex-col", media: "", details: "pt-stack-sm", extras: "" },
  "compact-row": { root: "", body: "flex-row items-start", media: "w-32", details: "pl-card-sm", extras: "" },
  "wide-row": { root: "", body: "flex-row items-start", media: "w-32 md:w-48", details: "pl-card-sm md:pl-card", extras: "" },
};

// looks 32px on a small photo, and still takes a 44px tap
const ON_PHOTO = "absolute z-1 rounded-pill pointer-coarse:size-8 pointer-coarse:after:absolute pointer-coarse:after:-inset-2";

// an option with one value is no choice, so it is filled in; anything else the shopper picks
const preset = (options: ProductOption[]): ProductSelection =>
  Object.fromEntries(
    options.flatMap((option) =>
      option.values.length === 1 && !option.values[0].disabled ? [[option.name, option.values[0].value]] : [],
    ),
  );

function OptionPicker({
  options,
  onConfirm,
}: {
  options: ProductOption[];
  onConfirm: (selection: ProductSelection) => void;
}) {
  const id = React.useId();
  const [picked, setPicked] = React.useState(() => preset(options));
  const missing = options.find((option) => !picked[option.name]);

  return (
    <div className="flex flex-col gap-stack-md">
      {options
        .filter((option) => option.values.length > 1)
        .map((option) => (
          <div key={option.name} className="flex flex-col gap-stack-sm">
            <p id={`${id}-${option.name}`} className="type-label text-fg">
              {option.name}
            </p>
            <ToggleGroup
              type="single"
              size="lg"
              value={picked[option.name] ?? ""}
              onValueChange={(value) => value && setPicked((current) => ({ ...current, [option.name]: value }))}
              aria-labelledby={`${id}-${option.name}`}
            >
              {option.values.map((value) => (
                <ToggleGroupItem
                  key={value.value}
                  value={value.value}
                  disabled={value.disabled}
                  className="disabled:line-through"
                >
                  {value.label ?? value.value}
                  {value.disabled && <span className="sr-only">, sold out</span>}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>
        ))}
      <Button type="button" size="lg" disabled={Boolean(missing)} onClick={() => onConfirm(picked)}>
        {missing ? `Choose ${missing.name.toLowerCase()}` : "Add to cart"}
      </Button>
    </div>
  );
}

// adds straight away, or asks first: a bottom sheet on a phone, a popover from 768px
function QuickAdd({
  title,
  options,
  unavailable,
  onAddToCart,
}: {
  title: string;
  options: ProductOption[];
  unavailable?: string;
  onAddToCart?: (selection: ProductSelection) => void;
}) {
  const [picker, setPicker] = React.useState<"sheet" | "popover" | null>(null);
  const button = React.useRef<HTMLButtonElement>(null);
  const asks = options.some((option) => option.values.length > 1);
  const reason =
    unavailable ?? (options.some((option) => option.values.every((value) => value.disabled)) ? "Sold out" : undefined);

  const press = () => {
    if (!asks) return onAddToCart?.(preset(options));
    if (picker) return setPicker(null);
    setPicker(window.matchMedia("(min-width: 48rem)").matches ? "popover" : "sheet");
  };

  const confirm = (selection: ProductSelection) => {
    setPicker(null);
    onAddToCart?.(selection);
  };

  // neither layer has a radix trigger, so focus is handed back by hand
  const restore = (event: Event) => {
    event.preventDefault();
    button.current?.focus();
  };

  return (
    <>
      <Popover.Root open={!reason && picker === "popover"} onOpenChange={(open) => !open && setPicker(null)}>
        <Popover.Anchor asChild>
          <Button
            ref={button}
            type="button"
            variant="inverse"
            size="icon-sm"
            disabled={Boolean(reason)}
            aria-label={reason ? `${title}: ${reason}` : asks ? `Choose options for ${title}` : `Add ${title} to cart`}
            aria-haspopup={asks ? "dialog" : undefined}
            aria-expanded={asks ? picker !== null : undefined}
            onClick={press}
            className={cn(ON_PHOTO, "right-2 bottom-2")}
          >
            <PlusIcon />
          </Button>
        </Popover.Anchor>
        <Popover.Portal>
          <Popover.Content
            align="end"
            sideOffset={8}
            collisionPadding={8}
            aria-label={`Options for ${title}`}
            onCloseAutoFocus={restore}
            // the button toggles itself, so a press on it must not also count as outside
            onInteractOutside={(event) => {
              if (button.current?.contains(event.target as Node)) event.preventDefault();
            }}
            className="z-popover flex w-72 flex-col gap-stack-md rounded-panel bg-popover p-card-sm text-fg shadow-overlay"
          >
            <p className="line-clamp-2 type-label text-fg">{title}</p>
            <OptionPicker options={options} onConfirm={confirm} />
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>

      <Sheet open={!reason && picker === "sheet"} onOpenChange={(open) => !open && setPicker(null)}>
        <SheetContent side="bottom" aria-describedby={undefined} onCloseAutoFocus={restore} className="gap-0">
          <SheetHeader>
            <SheetTitle>Choose options</SheetTitle>
            <p className="line-clamp-2 type-body-sm text-fg-muted">{title}</p>
          </SheetHeader>
          <div className="px-card-sm pb-card-sm">
            <OptionPicker options={options} onConfirm={confirm} />
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}

type ProductCardProps = Omit<React.ComponentProps<"article">, "title"> & {
  title: string;
  image: { src: string; alt: string };
  price: number;
  // replaces the formatted price, for ranges, rent periods and "contact for price"
  priceText?: string;
  // quieter words after the price, for example "to ₦890,000" or "per month"
  priceNote?: string;
  // keeps the title and the price on one line each, so cards in a row end up the same height
  singleLine?: boolean;
  // marks on the photo's top left, for example "Top rated" and the verified tick
  // a line above the title, for example the condition and offer chips
  eyebrow?: React.ReactNode;
  photoBadge?: React.ReactNode;
  // replaces the heart on the photo's top right, for a menu that holds Save among other actions
  photoAction?: React.ReactNode;
  originalPriceText?: string;
  wishlistLabel?: string;
  // more than one photo can be stepped through without leaving the card
  images?: { src: string; alt: string }[];
  href?: string;
  originalPrice?: number;
  currency?: string;
  locale?: string;
  rating?: number;
  reviewCount?: number;
  distance?: string;
  // for example "Used" or "New", shown before the rating
  condition?: string;
  options?: ProductOption[];
  // turns quick add off and says why, for example "Sale ended"
  unavailable?: string;
  layout?: ProductCardLayout;
  appearance?: ProductCardAppearance;
  wishlisted?: boolean;
  defaultWishlisted?: boolean;
  onWishlistChange?: (wishlisted: boolean) => void;
  onAddToCart?: (selection: ProductSelection) => void;
};

function ProductCard({
  title,
  image,
  images = [],
  price,
  priceText,
  priceNote,
  singleLine = false,
  photoBadge,
  eyebrow,
  photoAction,
  originalPriceText,
  wishlistLabel = "Save to wishlist",
  href,
  originalPrice,
  currency = "USD",
  locale = "en-US",
  rating,
  reviewCount,
  distance,
  condition,
  options = [],
  unavailable,
  children,
  layout = "auto",
  appearance = "plain",
  wishlisted,
  defaultWishlisted = false,
  onWishlistChange,
  onAddToCart,
  className,
  ...props
}: ProductCardProps) {
  const slots = LAYOUTS[layout];
  const [photo, setPhoto] = React.useState(0);
  const shown = images[photo] ?? image;
  const step = (by: number) => setPhoto((i) => (i + by + images.length) % images.length);
  const surface = appearance === "surface";
  const [localWishlisted, setLocalWishlisted] = React.useState(defaultWishlisted);
  const saved = wishlisted ?? localWishlisted;

  // whole prices drop the decimals, so ₦38,500 never reads as ₦38,500.00
  const whole = Number.isInteger(price) && (originalPrice === undefined || Number.isInteger(originalPrice));
  const money = React.useMemo(
    () =>
      new Intl.NumberFormat(locale, {
        style: "currency",
        currency,
        ...(whole && { minimumFractionDigits: 0, maximumFractionDigits: 0 }),
      }),
    [locale, currency, whole],
  );
  const discount =
    originalPrice && originalPrice > price
      ? Math.round((1 - price / originalPrice) * 100)
      : 0;

  const toggleWishlist = () => {
    setLocalWishlisted(!saved);
    onWishlistChange?.(!saved);
  };

  return (
    <article
      data-slot="product-card"
      data-layout={layout}
      data-appearance={appearance}
      className={cn(
        "group/product relative",
        surface && "overflow-hidden rounded-card bg-surface-default",
        slots.root,
        className,
      )}
      {...props}
    >
      <div className={cn("flex", slots.body)}>
        <AspectRatio ratio={1} className={cn("shrink-0", !surface && "rounded-panel", slots.media)}>
          <img
            src={shown.src}
            alt={shown.alt}
            loading="lazy"
            className="transition-transform duration-considered group-hover/product:scale-105 motion-reduce:transition-none motion-reduce:group-hover/product:scale-100"
          />
          {photoBadge && (
            <div className="absolute top-2 start-2 flex items-center gap-1">
              {photoBadge}
            </div>
          )}
          {photoAction ?? <Button
            type="button"
            variant="secondary"
            size="icon-sm"
            aria-label={wishlistLabel}
            aria-pressed={saved}
            onClick={toggleWishlist}
            className={cn(ON_PHOTO, "top-2 end-2 bg-canvas text-fg hover:bg-surface-hover aria-pressed:text-error-solid")}
          >
            <HeartIcon data-filled={saved} className={cn("size-icon-sm", saved && "animate-pop")} />
          </Button>}
          {images.length > 1 && (
            <>
              <Button type="button" variant="secondary" size="icon-xs" aria-label={`${t("Previous photo")}: ${title}`} onClick={() => step(-1)} className={cn(ON_PHOTO, "bottom-2 start-2 bg-canvas text-fg hover:bg-surface-hover")}>
                <ChevronLeftIcon className="rtl:-scale-x-100" />
              </Button>
              <span className="absolute bottom-2 left-1/2 z-1 -translate-x-1/2 rounded-pill bg-canvas px-2 type-caption text-fg tabular-nums">
                {photo + 1}/{images.length}
              </span>
              <Button type="button" variant="secondary" size="icon-xs" aria-label={`${t("Next photo")}: ${title}`} onClick={() => step(1)} className={cn(ON_PHOTO, "end-2 bottom-2 bg-canvas text-fg hover:bg-surface-hover")}>
                <ChevronRightIcon className="rtl:-scale-x-100" />
              </Button>
            </>
          )}
          {/* no cart on this platform unless a caller passes one */}
          {onAddToCart && <QuickAdd title={title} options={options} unavailable={unavailable} onAddToCart={onAddToCart} />}
        </AspectRatio>

        <div className={cn("flex min-w-0 flex-1 flex-col gap-2", slots.details, surface && "p-card-sm")}>
          {eyebrow}
          <h3 className={cn("type-body text-fg", singleLine ? "truncate" : "line-clamp-2")}>
            {href ? (
              <a href={href} className="after:absolute after:inset-0">
                {title}
              </a>
            ) : (
              title
            )}
          </h3>

          <p className={cn("flex items-baseline gap-x-2", singleLine ? "min-w-0" : "flex-wrap")}>
            <span className={cn("text-16 font-semibold text-brand-text tabular-nums", singleLine && "truncate")}>{priceText ?? money.format(price)}</span>
            {priceNote && <span className={cn("type-body-sm text-fg-secondary", singleLine && "truncate")}>{priceNote}</span>}
            {discount > 0 && (
              <s className={cn("type-caption text-fg-muted tabular-nums", slots.extras)}>
                <span className="sr-only">{t("Original price")} </span>
                {originalPriceText ?? money.format(originalPrice!)}
              </s>
            )}
          </p>

          {(condition || rating !== undefined || distance) && (
            <p className="flex flex-wrap items-center gap-x-stack-sm gap-y-1 type-body-sm text-fg-secondary">
              {condition && <span>{condition}</span>}
              {rating !== undefined && (
                <span className="flex items-center gap-1 tabular-nums">
                  <StarIcon aria-hidden data-filled className="size-glyph-sm text-brand-solid" />
                  <span className="sr-only">{t("Rated")} </span>
                  <span className="text-fg">{rating.toFixed(1)}</span>
                  <span className="sr-only"> {t("out of 5")}</span>
                  {reviewCount !== undefined && (
                    <span className={slots.extras}>
                      ({reviewCount.toLocaleString(locale)}
                      <span className="sr-only"> {t("reviews")}</span>)
                    </span>
                  )}
                </span>
              )}
              {distance && <span>{distance}</span>}
            </p>
          )}
          {children}
        </div>
      </div>
    </article>
  );
}

export {
  ProductCard,
  type ProductCardAppearance,
  type ProductCardLayout,
  type ProductCardProps,
  type ProductOption,
  type ProductSelection,
};
