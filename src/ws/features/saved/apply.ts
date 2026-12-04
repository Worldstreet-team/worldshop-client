import { toast } from "@/components/ui/toast";
import { navigateFromOutside } from "@ws/compat/runtime";
import { rules } from "@ws/config/marketplace-rules";
import { saveListing, unsaveListing } from "./store";

/** What every save control calls: changes the list, then says so. */
export function applySave(listingId: string, save: boolean, price_minor?: number) {
  if (!save) {
    unsaveListing(listingId);
    toast("Removed from your watchlist", { action: { label: "Undo", onClick: () => saveListing(listingId, price_minor) } });
    return;
  }
  const result = saveListing(listingId, price_minor);
  if (result === "full") {
    toast.warning(`Your watchlist is full (${rules.saved.maxListings} listings). Remove one to add this.`);
  } else if (result === "saved") {
    toast("Added to your watchlist", { action: { label: "View", onClick: () => navigateFromOutside("/saved") } });
  }
}
