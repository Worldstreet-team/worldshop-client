import type { Listing } from "@ws/lib/data/types";

export type Availability = "available" | "reserved" | "sold" | "ended" | "paused" | "gone";

export function availability(listing: Pick<Listing, "status" | "qty">): Availability {
  switch (listing.status) {
    case "live":
      return listing.qty > 0 ? "available" : "paused";
    case "reserved":
      return "reserved";
    case "sold":
      return "sold";
    case "ended":
      return "ended";
    case "paused":
      return "paused";
    default:
      return "gone";
  }
}

export const isUnavailable = (a: Availability) => a === "sold" || a === "ended" || a === "paused";
