import type { ReactNode } from 'react';
import { ArrowSwapHorizontal } from 'reicon-react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { priceText } from '@/features/listing/price';
import { EmptyState } from '@/features/marketplace/EmptyState';
import { compareHref } from '@ws/features/compare/href';
import { clearCompare } from '@ws/features/compare/store';
import { conditionLabel } from '@ws/features/listing-card/atoms/Chips';
import { listingPath } from '@ws/lib/data/repo';
import type { ListingWithSeller } from '@ws/lib/data/types';
import { formatDayRange } from '@ws/lib/format';
import { formatCurrency } from '@ws/lib/money';

/** One column per listing, one row per fact, so differences line up. A dash means the seller didn't say. */
export function CompareScreen({ listings }: { listings: readonly ListingWithSeller[] }) {
  const navigate = useNavigate();

  if (listings.length < 2) {
    return (
      <EmptyState level="h1" icon={<ArrowSwapHorizontal />} title="Compare listings" action={<Button asChild><Link to="/search">Browse listings</Link></Button>}>
        Pick 2 to 4 listings with “Add to compare” in a card’s menu.
      </EmptyState>
    );
  }

  const keys = [...new Set(listings.flatMap((l) => l.attributes.map((a) => a.key)))];
  // "Contact for price" has no number, so it can't be the cheapest.
  const cheapest = Math.min(...listings.filter((l) => l.price_kind !== 'on_request').map((l) => l.price_minor));
  const rows: [string, (l: ListingWithSeller) => ReactNode][] = [
    ['Price', (l) => <span className={l.price_kind !== 'on_request' && l.price_minor === cheapest ? 'font-semibold text-success-text' : 'font-semibold'}>{priceText(l)}</span>],
    ['Condition', (l) => (l.condition ? conditionLabel(l.condition) : '—')],
    ['Delivery', (l) => (l.delivery.length ? l.delivery.map((d) => `${d.fee_minor ? formatCurrency(d.fee_minor) : 'Free'} · ${formatDayRange(d.eta_days)}`).join(', ') : 'Arranged with the seller')],
    ['Location', (l) => `${l.location.area}, ${l.location.city}`],
    ['Returns', (l) => (l.return_days ? `${l.return_days} days` : 'No returns')],
    ['Offers', (l) => (l.offers_enabled ? 'Accepts offers' : 'Fixed price')],
    ['Seller', (l) => `${l.seller.shop_name}${l.seller.verified ? ' · verified' : ''}`],
    ['Seller feedback', (l) => (l.seller.feedback.count ? `${l.seller.feedback.positive_percent}% positive (${l.seller.feedback.count})` : 'New seller')],
    ...keys.map((key): [string, (l: ListingWithSeller) => ReactNode] => [key, (l) => l.attributes.find((a) => a.key === key)?.value ?? '—']),
  ];
  const ids = listings.map((l) => l.id);

  return (
    <div className="flex flex-col gap-stack-lg">
      <header className="flex flex-wrap items-center justify-between gap-stack-md">
        <h1 className="type-heading-2">Compare {listings.length} listings</h1>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => {
            clearCompare();
            navigate('/search');
          }}
        >
          Clear and close
        </Button>
      </header>
      <div role="region" aria-label="Comparison table" tabIndex={0} className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead><span className="sr-only">Detail</span></TableHead>
              {listings.map((l) => (
                <TableHead key={l.id} scope="col" className="min-w-40 whitespace-normal py-stack-sm align-top">
                  <div className="flex flex-col items-start gap-stack-xs">
                    {l.media[0] && <img src={l.media[0].url} alt="" className="size-28 rounded-card object-cover" />}
                    <Link to={listingPath(l)} className="type-label text-fg hover:underline">{l.title}</Link>
                    {listings.length > 2 && (
                      <Button asChild variant="link" size="sm">
                        <Link to={compareHref(ids.filter((x) => x !== l.id))}>Remove<span className="sr-only"> {l.title}</span></Link>
                      </Button>
                    )}
                  </div>
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map(([label, cell]) => (
              <TableRow key={label}>
                <TableHead scope="row" className="text-fg-muted">{label}</TableHead>
                {listings.map((l) => <TableCell key={l.id} className="whitespace-normal">{cell(l)}</TableCell>)}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <Button asChild variant="ghost" className="self-start"><Link to="/search">Keep browsing</Link></Button>
    </div>
  );
}
