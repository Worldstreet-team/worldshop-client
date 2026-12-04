import type { Metadata } from "next";
import { SellWizard } from "@/features/sell/SellWizard";
import { getAnchor } from "@ws/features/location/server";

export const metadata: Metadata = { title: "Create a listing", robots: { index: false, follow: false } };

export default async function Page() {
  const { anchor } = await getAnchor();
  return <SellWizard anchor={anchor} />;
}
