import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EscrowHelp, HelpPlaceholder } from "@/features/help/HelpScreen";

/* Help centre placeholder (SCR-027), so links that point here today aren't dead ends
   (audit F5). Known topics show their title; anything else is a 404, not a fake page.
   The pages themselves (with /help/escrow's four steps, flows L11.1) come in Phase 6. */

const TOPICS: Record<string, string> = {
  "": "Help centre",
  escrow: "How escrow protects you",
  "buyer-protection": "Buyer protection",
  fees: "Selling fees",
  safety: "Staying safe when you meet",
  "prohibited-items": "Prohibited and restricted items",
  "top-rated-sellers": "Top rated sellers",
  about: "About WorldStore",
  privacy: "Privacy",
  terms: "Terms of use",
  cookies: "Cookies",
};

async function topic(params: PageProps<"/help/[[...slug]]">["params"]) {
  const slug = (await params).slug?.join("/") ?? "";
  return TOPICS[slug];
}

export async function generateMetadata({ params }: PageProps<"/help/[[...slug]]">): Promise<Metadata> {
  return { title: (await topic(params)) ?? "Help centre", robots: { index: false, follow: true } };
}

export default async function HelpPage({ params }: PageProps<"/help/[[...slug]]">) {
  const resolved = await params;
  const slug = resolved.slug?.join("/") ?? "";
  const title = TOPICS[slug];
  if (!title) notFound();
  return slug === "escrow" ? <EscrowHelp /> : <HelpPlaceholder title={title} />;
}
