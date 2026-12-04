import type { Metadata } from "next";
import { Overview } from "@/features/seller-hub/Overview";

export const metadata: Metadata = { title: "Seller Hub", robots: { index: false, follow: false } };

export default function Page() {
  return <Overview />;
}
