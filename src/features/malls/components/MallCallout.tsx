import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@clerk/clerk-react';
import { BuildingIcon } from '@worldstreet/icons';
import { Button } from '@/components/ui/button';
import { mallService } from '@/features/malls/api';
import { toApiError } from '@/shared/lib/api';
import { billingInterval } from '@/features/stores/model';

const formatUsd = (minor: number) => `$${(minor / 100).toFixed(2)}`;

export default function MallCallout() {
  const { isSignedIn } = useAuth();
  const [priceMinor, setPriceMinor] = useState<number | null>(null);
  const [billing, setBilling] = useState('a month');
  const [substoreLimit, setSubstoreLimit] = useState<number | null>(null);
  const [ownsMall, setOwnsMall] = useState(false);

  useEffect(() => {
    let cancelled = false;

    mallService
      .getPlans()
      .then((res) => {
        const plan = res.data?.[0];
        if (cancelled || !plan) return;
        setPriceMinor(plan.amountMinor);
        setBilling(billingInterval(plan));
        setSubstoreLimit(plan.substoreLimit ?? null);
      })
      .catch(() => {
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!isSignedIn) return;
    let cancelled = false;

    mallService
      .getMyMall()
      .then(() => {
        if (!cancelled) setOwnsMall(true);
      })
      .catch((err: unknown) => {
        if (!cancelled && toApiError(err, '').statusCode !== 404) setOwnsMall(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isSignedIn]);

  const price = priceMinor === null ? null : `${formatUsd(priceMinor)} ${billing}`;
  const showOwnerCta = isSignedIn && ownsMall;

  return (
    <div className="flex flex-wrap items-center gap-stack-md rounded-card bg-surface-default p-card-sm">
      <BuildingIcon aria-hidden className="size-icon-md shrink-0 text-fg-muted" />
      <div className="flex min-w-48 flex-1 flex-col gap-1">
        <h2 className="type-label">{showOwnerCta ? 'Your mall' : 'Own a mall'}</h2>
        <p className="type-body-sm text-fg-muted">
          {showOwnerCta
            ? 'Manage your stores, featured products and subscription.'
            : `Run several storefronts under one roof${
                substoreLimit ? `, up to ${substoreLimit} stores` : ''
              }, all covered by one subscription${price ? ` of ${price}` : ''}.`}
        </p>
      </div>
      <Button asChild variant="secondary" size="sm">
        <Link to={showOwnerCta ? '/mall' : '/mall/register'}>{showOwnerCta ? 'Go to your mall' : 'Create your mall'}</Link>
      </Button>
    </div>
  );
}
