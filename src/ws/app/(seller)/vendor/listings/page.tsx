import type { Metadata } from "next";
import { Listings } from "@/features/seller-hub/Listings";

export const metadata: Metadata = { title: "Listings · Seller Hub", robots: { index: false, follow: false } };

export default function Page() {
  return <Listings />;
}
