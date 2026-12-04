import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { rules } from "@ws/config/marketplace-rules";
import { CompareScreen } from "@/features/compare/CompareScreen";
import { repos } from "@ws/lib/data";
import { first } from "@ws/lib/search/params";

export const metadata: Metadata = { title: "Compare listings", robots: { index: false, follow: false } };

export default async function Page({ searchParams }: PageProps<"/compare">) {
  if (!rules.flags.compare) notFound();
  const ids = (first((await searchParams).ids) ?? "").split(",").filter((id) => /^[\w-]{1,40}$/.test(id)).slice(0, rules.compare.max);
  const found = ids.length ? await repos.listings.list({ ids }) : [];
  return <CompareScreen listings={ids.flatMap((id) => found.filter((l) => l.id === id))} />;
}
