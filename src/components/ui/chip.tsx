import * as React from "react";
import { Check as CheckIcon, X as XIcon } from "reicon-react";
import { cn } from "@/lib/utils";

const chipBase =
  "inline-flex h-control-sm shrink-0 items-center gap-icon-gap whitespace-nowrap press rounded-pill bg-surface-hover px-control-x-sm type-label text-fg-secondary transition-[color,background-color,scale] motion-reduce:transition-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-glyph-sm";

type ToggleChipProps = React.ComponentProps<"button"> & {
  selected?: boolean;
  onRemove?: never;
  removeLabel?: never;
};

type RemovableChipProps = React.ComponentProps<"span"> & {
  onRemove: () => void;
  removeLabel?: string;
  selected?: never;
};

type ChipProps = ToggleChipProps | RemovableChipProps;

function Chip(props: ChipProps) {
  if (props.onRemove) {
    const {
      className,
      children,
      onRemove,
      removeLabel = "Remove",
      ...rest
    } = props;

    return (
      <span
        data-slot="chip"
        className={cn(chipBase, "pr-1 text-fg", className)}
        {...rest}
      >
        {children}
        <button
          type="button"
          data-slot="chip-remove"
          aria-label={removeLabel}
          onClick={onRemove}
          className="inline-flex size-control-xs cursor-pointer items-center justify-center rounded-pill text-fg-muted transition-colors hover:bg-surface-strong hover:text-fg motion-reduce:transition-none"
        >
          <XIcon />
        </button>
      </span>
    );
  }

  const { className, children, selected, type = "button", ...rest } =
    props as ToggleChipProps;

  return (
    <button
      type={type}
      data-slot="chip"
      data-selected={selected || undefined}
      aria-pressed={selected}
      className={cn(
        chipBase,
        "cursor-pointer hover:bg-surface-strong disabled:pointer-events-none disabled:opacity-disabled",
        selected &&
          "bg-inverse-solid text-inverse-on-solid hover:bg-inverse-solid-hover",
        className,
      )}
      {...rest}
    >
      {selected && <CheckIcon data-slot="chip-check" />}
      {children}
    </button>
  );
}

export { Chip, type ChipProps };
