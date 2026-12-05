import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PlusCircleIcon, PackageIcon } from '@worldstreet/icons';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SearchInput } from '@/components/ui/search-input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog } from '@/components/app/dialog';
import { RowMenu, type RowMenuItem } from '@/components/app/row-menu';
import { EmptyState } from '@/features/marketplace/EmptyState';
import type { Listing, ListingStatus } from '@/features/stores/api';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { toast } from '@/shared/store/uiStore';
import { errorText, photoOf, priceOf, STATUS, useListingActions, useMyListings } from '@ws/features/sell/live';
import { listingPath } from '@ws/lib/data/repo';
import { count, when } from './format';
import { InlinePrice } from './InlinePrice';
import { SellerHubLoading } from './Overview';
import { Failed, Thumb } from './parts';

const TABS = [
  { value: 'PUBLISHED', label: 'Live' },
  { value: 'DRAFT', label: 'Drafts' },
  { value: 'HIDDEN', label: 'Hidden' },
  { value: 'REMOVED', label: 'Removed' },
] as const satisfies readonly { value: ListingStatus; label: string }[];

const TONE = { PUBLISHED: 'success', DRAFT: 'warning', HIDDEN: 'secondary', REMOVED: 'destructive' } as const;

export function Listings() {
  usePageTitle('Listings · Seller Hub');
  const { data, isPending, isError, error, refetch } = useMyListings();
  // ?tab=DRAFT opens on the drafts, as the hub's "Publish a listing" task links.
  const [params, setParams] = useSearchParams();
  const tab: ListingStatus = TABS.find((t) => t.value === params.get('tab'))?.value ?? 'PUBLISHED';
  const [query, setQuery] = useState('');
  const [deleting, setDeleting] = useState<Listing | null>(null);
  const actions = useListingActions();

  if (isPending) return <SellerHubLoading label="Loading your listings" />;
  if (isError || !data) return <Failed title="Listings" error={error} retry={() => void refetch()} />;

  const q = query.trim().toLowerCase();
  const rows = data.filter((l) => l.status === tab && (!q || l.name.toLowerCase().includes(q)));
  const run = (label: string, p: Promise<{ message?: string }>) =>
    p.then(
      (res) => toast.success(res.message || label),
      (err) => toast.error(errorText(err, "That didn't work. Try again.")),
    );

  const menu = (l: Listing): RowMenuItem[] => [
    ...(l.status !== 'REMOVED' ? [{ label: l.status === 'DRAFT' ? 'Continue editing' : 'Edit', to: `/sell/${l.id}` }] : []),
    ...(l.status === 'PUBLISHED' ? [{ label: 'View on WorldStore', to: listingPath({ id: l.id, slug: l.slug }) }] : []),
    ...(l.status === 'DRAFT' || l.status === 'HIDDEN' ? [{ label: 'Publish', onSelect: () => void run('Published', actions.publish.mutateAsync(l.id)) }] : []),
    ...(l.status === 'PUBLISHED' ? [{ label: 'Hide from buyers', onSelect: () => void run('Hidden from buyers', actions.hide.mutateAsync(l.id)) }] : []),
    { label: 'Delete', danger: true, onSelect: () => setDeleting(l) },
  ];

  return (
    <div className="flex flex-col gap-stack-lg">
      <header className="flex flex-wrap items-center justify-between gap-stack-md">
        <h1 className="type-heading-1">Listings</h1>
        <Button asChild><Link to="/sell/new"><PlusCircleIcon />Create listing</Link></Button>
      </header>

      <Tabs value={tab} onValueChange={(next) => setParams(next === 'PUBLISHED' ? {} : { tab: next }, { replace: true })}>
        <TabsList aria-label="Listing status" className="max-w-full justify-start overflow-x-auto">
          {TABS.map((t) => <TabsTrigger key={t.value} value={t.value}>{t.label} ({data.filter((l) => l.status === t.value).length})</TabsTrigger>)}
        </TabsList>
        <TabsContent value={tab} className="flex flex-col gap-stack-md">
          <SearchInput aria-label="Search your listings" placeholder="Search your listings" value={query} onChange={(e) => setQuery(e.target.value)} wrapperClassName="max-w-md" />
          {rows.length ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Item</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead className="max-md:hidden">Views</TableHead>
                  <TableHead className="max-md:hidden">Inquiries</TableHead>
                  <TableHead className="max-sm:hidden">Status</TableHead>
                  <TableHead className="max-lg:hidden">Updated</TableHead>
                  <TableHead><span className="sr-only">Actions</span></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((l) => {
                  const problems = l.compliance && !l.compliance.compliant ? l.compliance.problems : [];
                  return (
                    <TableRow key={l.id}>
                      <TableCell>
                        <div className="flex items-center gap-stack-sm">
                          <span className="max-sm:hidden"><Thumb src={photoOf(l)} /></span>
                          <div className="min-w-0 whitespace-normal">
                            <span className="line-clamp-2 type-label">{l.name || 'Untitled draft'}</span>
                            {problems.length > 0 && <span className="block type-caption text-warning-text">{problems[0]}</span>}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {l.priceType === 'FIXED' && l.status !== 'REMOVED' ? (
                          <InlinePrice label={`Price of ${l.name}`} value={l.basePrice ?? 0} onSave={(basePrice) => void run(`Saved the price of “${l.name}”`, actions.price.mutateAsync({ id: l.id, basePrice }))} />
                        ) : (
                          priceOf(l)
                        )}
                      </TableCell>
                      <TableCell className="tabular-nums max-md:hidden">{count(l.viewCount)}</TableCell>
                      <TableCell className="tabular-nums max-md:hidden">{count(l.inquiryCount)}</TableCell>
                      <TableCell className="max-sm:hidden"><Badge variant={TONE[l.status]}>{STATUS[l.status].label}</Badge></TableCell>
                      <TableCell className="max-lg:hidden">{when(l.updatedAt)}</TableCell>
                      <TableCell className="text-right"><RowMenu label={`Actions for ${l.name}`} items={menu(l)} /></TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          ) : (
            <EmptyState
              icon={<PackageIcon />}
              title={q ? 'No listings match' : `No ${TABS.find((t) => t.value === tab)!.label.toLowerCase()} listings`}
              action={tab !== 'REMOVED' && !q && <Button asChild variant="secondary"><Link to="/sell/new">Create a listing</Link></Button>}
            />
          )}
          {tab === 'REMOVED' && rows.length > 0 && <p className="type-caption text-fg-muted">WorldStore removed these for breaking the listing rules. Contact support if you think one was removed by mistake.</p>}
        </TabsContent>
      </Tabs>

      {deleting && (
        <Dialog title="Delete this listing?" onClose={() => setDeleting(null)}>
          <p className="type-body-sm text-fg-secondary">“{deleting.name || 'Untitled draft'}” is deleted for good, with its photos. Conversations about it stay in your inbox.</p>
          <div className="flex flex-wrap justify-end gap-stack-sm">
            <Button type="button" variant="secondary" onClick={() => setDeleting(null)}>Keep</Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => {
                const target = deleting;
                setDeleting(null);
                void run(`Deleted “${target.name || 'Untitled draft'}”`, actions.remove.mutateAsync(target.id));
              }}
            >
              Delete
            </Button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
