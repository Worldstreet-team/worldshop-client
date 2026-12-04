import type { Metadata } from "next";
import { SavedScreen } from "@/features/saved/SavedScreen";
import { getAnchor } from "@ws/features/location/server";
import { first } from "@ws/lib/search/params";

/* SCR-006 Saved (flows B4): Listings · Sellers · Searches. */

export const metadata: Metadata = { title: "Saved", robots: { index: false, follow: false } };

const TABS = ["listings", "sellers", "searches"] as const;

export default async function SavedPage({ searchParams }: PageProps<"/saved">) {
  const wanted = first((await searchParams).tab);
  const tab = TABS.find((t) => t === wanted) ?? "listings";
  const { anchor } = await getAnchor();
  return <SavedScreen tab={tab} anchor={anchor} />;
}
