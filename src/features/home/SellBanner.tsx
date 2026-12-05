import { ArrowRightIcon } from '@worldstreet/icons';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ESCROW } from '@ws/lib/copy/escrow';

export function SellBanner() {
  return (
    <section aria-labelledby="home-sell" className="flex flex-col items-start gap-stack-md rounded-card bg-surface-default p-card md:flex-row md:items-center md:justify-between">
      <div className="flex flex-col gap-1">
        <h2 id="home-sell" className="type-heading-3">Open your shop in minutes</h2>
        <p className="type-body-sm text-fg-secondary">Snap a few photos, set your price and choose how buyers get it. {ESCROW.payout}</p>
      </div>
      <Button asChild variant="inverse">
        <Link to="/vendor">
          Start selling
          <ArrowRightIcon />
        </Link>
      </Button>
    </section>
  );
}
