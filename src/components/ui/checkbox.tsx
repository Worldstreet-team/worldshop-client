"use client";

import * as React from "react";
import { Check as CheckIcon, Minus as MinusIcon } from "reicon-react";
import { Checkbox as CheckboxPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";

function Checkbox({
  className,
  ...props
}: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "peer group/checkbox relative size-5 shrink-0 cursor-pointer rounded-xs border border-line-control bg-transparent text-brand-on-solid transition-colors after:absolute after:-inset-1 disabled:cursor-not-allowed disabled:opacity-disabled aria-invalid:border-error-border data-[state=checked]:border-brand-solid data-[state=checked]:bg-brand-solid data-[state=indeterminate]:border-brand-solid data-[state=indeterminate]:bg-brand-solid motion-reduce:transition-none",
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="grid place-content-center text-current [&>svg]:size-glyph-xs"
      >
        <CheckIcon
          strokeWidth={2}
          className="hidden size-glyph-xs group-data-[state=checked]/checkbox:block"
        />
        <MinusIcon
          strokeWidth={2}
          className="hidden size-glyph-xs group-data-[state=indeterminate]/checkbox:block"
        />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

export { Checkbox };
