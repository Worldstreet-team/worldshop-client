import * as React from "react";
import { cn } from "@/lib/utils";

// css aspect-ratio instead of radix's padding box, so a container or breakpoint class can change the ratio
function AspectRatio({
  ratio = 1,
  className,
  style,
  ...props
}: React.ComponentProps<"div"> & { ratio?: number }) {
  return (
    <div
      data-slot="aspect-ratio"
      style={{ "--ratio": ratio, ...style } as React.CSSProperties}
      className={cn(
        "relative aspect-(--ratio) w-full overflow-hidden bg-surface-hover [&>img]:size-full [&>img]:object-cover [&>video]:size-full [&>video]:object-cover",
        className,
      )}
      {...props}
    />
  );
}

export { AspectRatio };
