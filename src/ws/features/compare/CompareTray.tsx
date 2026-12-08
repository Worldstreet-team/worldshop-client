import { XCircleIcon } from "@worldstreet/icons";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { rules } from "@ws/config/marketplace-rules";
import { useListings } from "@ws/features/saved/useListings";
import { clearCompare, compareHref, toggleCompare, useCompare } from "./store";

/** Stays at the bottom of the screen while anything is picked. */
export function CompareTray() {
  const ids = useCompare();
  const { pathname } = useLocation();
  const listings = useListings(ids);
  if (!rules.flags.compare || ids.length === 0 || pathname === "/compare") return null;
  return (
    <aside aria-label="Compare" className="fixed inset-x-0 bottom-stack-md max-md:bottom-24 z-floating mx-auto flex w-fit max-w-[calc(100%-1rem)] flex-wrap items-center justify-center gap-stack-xs md:gap-stack-md rounded-panel bg-popover p-stack-sm text-fg shadow-overlay">
      <ul className="flex gap-stack-xs">
        {ids.map((id) => {
          const listing = listings?.find((x) => x.id === id);
          return (
            <li key={id} className="relative">
              {listing?.media[0] ? (
                <img src={listing.media[0].url} alt="" className="size-12 rounded-control object-cover" />
              ) : (
                <span className="block size-12 rounded-control bg-surface-hover" />
              )}
              <span className="sr-only">{listing?.title ?? id}</span>
              <button type="button" aria-label={`Remove ${listing?.title ?? "item"} from compare`} onClick={() => toggleCompare(id)} className="absolute -top-2 -right-2 grid size-6 place-items-center rounded-pill bg-canvas">
                <XCircleIcon className="size-icon-sm" />
              </button>
            </li>
          );
        })}
      </ul>
      <p className="type-body-sm tabular-nums">{ids.length} of {rules.compare.max}</p>
      {ids.length < 2 ? (
        <Button type="button" size="sm" disabled>Pick one more</Button>
      ) : (
        <Button asChild size="sm">
          <Link to={compareHref(ids)}>Compare</Link>
        </Button>
      )}
      <Button type="button" variant="ghost" size="sm" onClick={clearCompare}>Clear</Button>
    </aside>
  );
}
