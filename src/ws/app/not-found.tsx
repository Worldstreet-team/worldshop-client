import { Link } from "react-router-dom";
import { SearchXIcon } from "@worldstreet/icons";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/features/marketplace/EmptyState";
import { usePageTitle } from "@/shared/hooks/usePageTitle";

export function NotFoundContent() {
  return (
    <EmptyState level="h1" icon={<SearchXIcon />} title="We can't find that page" action={<Button asChild variant="secondary"><Link to="/">Back to shopping</Link></Button>}>
      The link may be old or mistyped. Start again from the home page, where search is at the top.
    </EmptyState>
  );
}

export default function NotFound() {
  usePageTitle("Not found");
  return (
    <main id="main" className="mx-auto w-full max-w-page flex-1 px-gutter py-card-sm" tabIndex={-1}>
      <NotFoundContent />
    </main>
  );
}
