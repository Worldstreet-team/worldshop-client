import type { Metadata } from "next";
import { InboxScreen } from "@/features/inbox/InboxScreen";
import { dealListings } from "@ws/features/negotiation/data";

export const metadata: Metadata = { title: "Offers", robots: { index: false, follow: false } };

export default async function OffersPage() {
  return <InboxScreen mode="offers" listings={await dealListings()} />;
}
