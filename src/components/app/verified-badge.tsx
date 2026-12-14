import { CheckIcon } from "@worldstreet/icons";
import { cn } from "@/lib/utils";

const SIZES = {
  sm: { badge: "size-4", glyph: "size-glyph-xs" },
  md: { badge: "size-5", glyph: "size-glyph-xs" },
  lg: { badge: "size-6", glyph: "size-glyph-sm" },
} as const;

export function VerifiedBadge({ label = "Verified ID", size = "sm", className }: { label?: string; size?: keyof typeof SIZES; className?: string }) {
  const s = SIZES[size];
  return (
    <span role="img" aria-label={label} className={cn("inline-grid shrink-0 place-items-center rounded-pill bg-brand-solid text-brand-on-solid", s.badge, className)}>
      <CheckIcon aria-hidden className={s.glyph} />
    </span>
  );
}
