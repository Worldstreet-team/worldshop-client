import * as React from "react";
import { cn } from "@/lib/utils";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-24 w-full rounded-control bg-surface-hover px-control-x py-2 type-body text-fg transition-colors placeholder:text-fg-muted disabled:cursor-not-allowed disabled:text-fg-disabled aria-invalid:bg-error-bg-subtle aria-invalid:rounded-b-none aria-invalid:border-b-2 aria-invalid:border-error-default motion-reduce:transition-none md:type-body-sm",
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };
