import type { Metadata } from "next";
import { InboxScreen } from "@/features/inbox/InboxScreen";
import { dealListings } from "@ws/features/negotiation/data";

export const metadata: Metadata = { title: "Inbox", robots: { index: false, follow: false } };

export default async function InboxPage() {
  return <InboxScreen mode="inbox" listings={await dealListings()} />;
}
