import { Link } from "react-router-dom";
import { SearchXIcon } from "@worldstreet/icons";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/features/marketplace/EmptyState";
import { usePageTitle } from "@/shared/hooks/usePageTitle";

/* SCR-029 404 (R-007): say what happened and give a way on, never a dead end. */
export function NotFoundContent() {
  return (
    <EmptyState level="h1" icon={<SearchXIcon />} title="We can't find that page" action={<Button asChild variant="secondary"><Link to="/">Back to shopping</Link></Button>}>
      The link may be old or mistyped. Start again from the home page, where search is at the top.
    </EmptyState>
  );
}

/** The whole-page 404, for paths outside every layout's main. */
export default function NotFound() {
  usePageTitle("Not found");
  return (
    <main id="main" className="mx-auto w-full max-w-page flex-1 px-gutter py-card-sm" tabIndex={-1}>
      <NotFoundContent />
    </main>
  );
}
