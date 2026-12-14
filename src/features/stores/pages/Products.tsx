import { useState, useEffect, useCallback, useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowDownIcon, ArrowLeftIcon, ArrowUpIcon, PackageIcon, ChevronLeftIcon, ChevronRightIcon, FileDownIcon, PlusIcon, SortIcon,
} from '@worldstreet/icons';
import { Alert } from '@/components/app/alert';
import { RowMenu, type RowMenuItem } from '@/components/app/row-menu';
import { Skeleton } from '@/components/app/skeleton';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { SearchInput } from '@/components/ui/search-input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { EmptyState } from '@/features/marketplace/EmptyState';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { type Listing, type ListingStatus as Status, type ListingFilters } from '@/features/stores/api';
import { useListingApi } from '@/features/stores/context/ListingApiContext';
import { useUIStore } from '@/shared/store/uiStore';
import { toApiError } from '@/shared/lib/api';
import { firstImage, fmtNaira, postedAgo } from '@/features/listings/model';
import { imageFallback, PRODUCT_PLACEHOLDER } from '@/shared/utils/imageFallback';
import { formatLocation } from '@/shared/utils/locations';
import { listingPath } from '@ws/lib/data/repo';
import DealModal from '@/features/stores/components/vendor/DealModal';
import BulkDealModal from '@/features/stores/components/vendor/BulkDealModal';
import { liveDeal } from '@/features/stores/hooks/useListingEditor';

const errMessage = (err: unknown, fallback: string) => {
  const e = toApiError(err, fallback);
  const fieldError = e.errors && Object.values(e.errors)[0];
  return fieldError || e.message;
};

const REQUIREMENTS_PREFIX = 'Listing does not meet the requirements: ';
const asProblems = (message: string): string[] =>
  message.startsWith(REQUIREMENTS_PREFIX)
    ? message.slice(REQUIREMENTS_PREFIX.length).split('; ').filter(Boolean)
    : [message];

const STATUS_TABS: Array<{ key: Status | 'ALL'; label: string }> = [
  { key: 'ALL', label: 'All' },
  { key: 'PUBLISHED', label: 'Active' },
  { key: 'DRAFT', label: 'Draft' },
  { key: 'HIDDEN', label: 'Hidden' },
  { key: 'REMOVED', label: 'Removed' },
];

const PAGE_SIZES = [10, 25, 50];

const STATUS_BADGE: Record<Status, { tone: 'success' | 'warning' | 'secondary' | 'destructive'; label: string }> = {
  PUBLISHED: { tone: 'success', label: 'Active' },
  DRAFT: { tone: 'warning', label: 'Draft' },
  HIDDEN: { tone: 'secondary', label: 'Hidden' },
  REMOVED: { tone: 'destructive', label: 'Removed by admin' },
};

function priceLabel(l: Listing): string {
  if (l.priceType === 'ON_REQUEST') return 'On request';
  if (l.priceType === 'RANGE' && l.basePrice != null && l.maxPrice != null) {
    return `${fmtNaira(l.basePrice)} – ${fmtNaira(l.maxPrice)}`;
  }
  return l.basePrice != null ? fmtNaira(l.basePrice) : '—';
}

type SortKey = 'name' | 'status' | 'price' | 'views' | 'inquiries' | 'posted';
const SORT_VALUE: Record<SortKey, (l: Listing) => number | string> = {
  name: (l) => l.name.toLowerCase(),
  status: (l) => l.status,
  price: (l) => l.basePrice ?? -1,
  views: (l) => l.viewCount,
  inquiries: (l) => l.inquiryCount,
  posted: (l) => Date.parse(l.publishedAt ?? l.updatedAt) || 0,
};

function pageList(page: number, count: number): Array<number | 'gap'> {
  if (count <= 7) return Array.from({ length: count }, (_, i) => i + 1);
  const out: Array<number | 'gap'> = [1];
  const from = Math.max(2, Math.min(page - 1, count - 4));
  const to = Math.min(count - 1, Math.max(page + 1, 5));
  if (from > 2) out.push('gap');
  for (let p = from; p <= to; p++) out.push(p);
  if (to < count - 1) out.push('gap');
  out.push(count);
  return out;
}

function csvOf(rows: Listing[]): string {
  const cell = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const head = ['Listing', 'Status', 'Price', 'Views', 'Inquiries', 'Category', 'Location'];
  const body = rows.map((l) =>
    [l.name, l.status, priceLabel(l), l.viewCount, l.inquiryCount, l.category?.name, formatLocation([l.city, l.state], l.country)]
      .map(cell)
      .join(','),
  );
  return [head.map(cell).join(','), ...body].join('\n');
}

export default function VendorListings() {
  const { api: listingService, productsBasePath, dashboardPath, parent, getVisibility } = useListingApi();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [listings, setListings] = useState<Listing[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [busyIds, setBusyIds] = useState<Set<string>>(new Set());
  const [publishErrors, setPublishErrors] = useState<Record<string, string[]>>({});
  const [storeLive, setStoreLive] = useState<boolean | null>(null);
  const [tab, setTab] = useState<Status | 'ALL'>('ALL');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState(() => params.get('q') ?? '');
  const [appliedSearch, setAppliedSearch] = useState(() => params.get('q') ?? '');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [dealFor, setDealFor] = useState<Listing | null>(null);
  const [bulkDeal, setBulkDeal] = useState(false);
  const [sort, setSort] = useState<{ key: SortKey; dir: 'asc' | 'desc' } | null>(null);
  const addToast = useUIStore((s) => s.addToast);
  usePageTitle('Listings');

  const urlQ = params.get('q') ?? '';
  const [seenQ, setSeenQ] = useState(urlQ);
  if (seenQ !== urlQ) {
    setSeenQ(urlQ);
    setSearch(urlQ);
    setAppliedSearch(urlQ);
    setPage(1);
  }

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const filters: ListingFilters = {
        page,
        limit: pageSize,
        ...(tab !== 'ALL' ? { status: tab } : {}),
        ...(appliedSearch ? { search: appliedSearch } : {}),
      };
      const res = await listingService.list(filters);
      setListings(res.data);
      setPublishErrors({});
      setSelected(new Set());
      setTotal(res.pagination.total);
      setTotalPages(res.pagination.totalPages);
    } catch (err: unknown) {
      addToast({ type: 'error', message: errMessage(err, 'Failed to load listings') });
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, tab, appliedSearch, addToast, listingService]);

  useEffect(() => {
    load();
  }, [load]);

  const counts = useQuery({
    queryKey: ['vendor', 'listing-counts', productsBasePath, total],
    queryFn: async () => {
      const entries = await Promise.all(
        STATUS_TABS.map(async (t) => {
          const res = await listingService.list({ page: 1, limit: 1, ...(t.key !== 'ALL' ? { status: t.key } : {}) });
          return [t.key, res.pagination.total] as const;
        }),
      );
      return Object.fromEntries(entries) as Record<Status | 'ALL', number>;
    },
    staleTime: 30_000,
  });

  useEffect(() => {
    let cancelled = false;
    getVisibility()
      .then((visible) => {
        if (!cancelled) setStoreLive(visible);
      })
      .catch(() => {
        if (!cancelled) setStoreLive(null);
      });
    return () => {
      cancelled = true;
    };
  }, [getVisibility]);

  const markBusy = (id: string) => setBusyIds((prev) => new Set(prev).add(id));
  const clearBusy = (id: string) =>
    setBusyIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });

  const publish = async (listing: Listing, quiet = false) => {
    markBusy(listing.id);
    try {
      const res = await listingService.publish(listing.id);
      if (!quiet) addToast({ type: 'success', message: res.message ?? 'Listing published' });
      return true;
    } catch (err: unknown) {
      const message = errMessage(err, 'Could not publish this listing');
      setPublishErrors((prev) => ({ ...prev, [listing.id]: asProblems(message) }));
      if (!quiet) addToast({ type: 'error', message });
      return false;
    } finally {
      clearBusy(listing.id);
    }
  };

  const hide = async (listing: Listing, quiet = false) => {
    markBusy(listing.id);
    try {
      await listingService.unpublish(listing.id);
      if (!quiet) addToast({ type: 'success', message: 'Listing hidden from buyers' });
      return true;
    } catch (err: unknown) {
      if (!quiet) addToast({ type: 'error', message: errMessage(err, 'Could not hide this listing') });
      return false;
    } finally {
      clearBusy(listing.id);
    }
  };

  const remove = async (listing: Listing, quiet = false) => {
    markBusy(listing.id);
    try {
      await listingService.remove(listing.id);
      if (!quiet) addToast({ type: 'success', message: 'Listing deleted' });
      return true;
    } catch (err: unknown) {
      if (!quiet) addToast({ type: 'error', message: errMessage(err, 'Could not delete this listing') });
      return false;
    } finally {
      clearBusy(listing.id);
    }
  };

  const one = async (action: (l: Listing) => Promise<boolean>, l: Listing) => {
    const ok = await action(l);
    if (ok) await load();
  };

  const selectedRows = listings.filter((l) => selected.has(l.id));
  const canShow = selectedRows.some((l) => l.status === 'DRAFT' || l.status === 'HIDDEN');
  const canHide = selectedRows.some((l) => l.status === 'PUBLISHED');

  const bulk = async (kind: 'show' | 'hide' | 'delete') => {
    const rows = selectedRows;
    const eligible = rows.filter((l) =>
      kind === 'show' ? l.status === 'DRAFT' || l.status === 'HIDDEN'
        : kind === 'hide' ? l.status === 'PUBLISHED'
          : l.status !== 'REMOVED',
    );
    if (eligible.length === 0) return;
    if (kind === 'delete' && !window.confirm(`Delete ${eligible.length} ${eligible.length === 1 ? 'listing' : 'listings'}? This cannot be undone.`)) {
      return;
    }
    const action = kind === 'show' ? publish : kind === 'hide' ? hide : remove;
    const failed: Listing[] = [];
    for (const l of eligible) if (!(await action(l, true))) failed.push(l);
    const done = eligible.length - failed.length;
    const verb = kind === 'show' ? 'now visible' : kind === 'hide' ? 'hidden' : 'deleted';
    addToast({
      type: failed.length ? 'error' : 'success',
      message: failed.length
        ? `${done} of ${eligible.length} ${verb}.${kind === 'show' ? ' The rest show why on their rows.' : ''}`
        : `${done} ${done === 1 ? 'listing' : 'listings'} ${verb}.`,
    });
    if (kind === 'show' && failed.length) {
      const ok = new Set(eligible.filter((l) => !failed.includes(l)).map((l) => l.id));
      setListings((prev) => prev.map((l) => (ok.has(l.id) ? { ...l, status: 'PUBLISHED' } : l)));
      setSelected(new Set(failed.map((l) => l.id)));
    } else if (done > 0) await load();
  };

  const rows = useMemo(() => {
    if (!sort) return listings;
    const value = SORT_VALUE[sort.key];
    const dir = sort.dir === 'asc' ? 1 : -1;
    return [...listings].sort((a, b) => (value(a) > value(b) ? dir : value(a) < value(b) ? -dir : 0));
  }, [listings, sort]);

  const allOnPage = rows.length > 0 && rows.every((l) => selected.has(l.id));
  const someOnPage = rows.some((l) => selected.has(l.id));

  const sortHeader = (key: SortKey, label: string, className?: string) => {
    const on = sort?.key === key;
    const Icon = !on ? SortIcon : sort.dir === 'asc' ? ArrowUpIcon : ArrowDownIcon;
    return (
      <TableHead className={className} aria-sort={on ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined}>
        <button
          type="button"
          className="inline-flex cursor-pointer items-center gap-1 hover:text-fg"
          onClick={() => setSort(on && sort.dir === 'desc' ? { key, dir: 'asc' } : on ? null : { key, dir: 'desc' })}
        >
          {label}
          <Icon aria-hidden className="size-glyph-xs" />
        </button>
      </TableHead>
    );
  };

  const exportCsv = () => {
    const blob = new Blob([csvOf(rows)], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'listings.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const filtered = Boolean(appliedSearch) || tab !== 'ALL';
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);

  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const applySearch = (value: string) => {
    if (value === appliedSearch) return;
    setAppliedSearch(value);
    setPage(1);
  };

  return (
    <div className="flex flex-col gap-stack-lg">
      {parent && (
        <Button asChild variant="ghost" size="sm" className="self-start">
          <Link to={parent.to}><ArrowLeftIcon aria-hidden />{parent.label}</Link>
        </Button>
      )}

      <header className="flex flex-wrap items-center justify-between gap-stack-md">
        <div>
          <h1 className="type-heading-1">Listings</h1>
          <p className="type-body-sm text-fg-muted">Manage inventory, visibility, drafts, and performance from one working view.</p>
        </div>
        <div className="flex items-center gap-stack-sm">
          <Button type="button" variant="ghost" size="icon" aria-label="Export listings" title="Export this page as CSV" disabled={rows.length === 0} onClick={exportCsv}>
            <FileDownIcon aria-hidden />
          </Button>
          <Button asChild><Link to={`${productsBasePath}/new`}><PlusIcon aria-hidden />Create listing</Link></Button>
        </div>
      </header>

      {storeLive === false && (
        <Alert tone="info">
          Your store is not visible to buyers yet, so published listings stay private. <Link to={dashboardPath} className="underline">Activate</Link>
        </Alert>
      )}

      {selected.size > 0 ? (
        <div role="toolbar" aria-label="Bulk actions" className="flex flex-wrap items-center gap-stack-xs">
          <span className="mr-stack-sm type-label tabular-nums" aria-live="polite">{selected.size} of {rows.length} selected</span>
          <Button type="button" variant="ghost" size="sm" onClick={() => setSelected(new Set(rows.map((l) => l.id)))}>Select all</Button>
          <Button type="button" variant="ghost" size="sm" onClick={() => setSelected(new Set())}>Clear</Button>
          <Button type="button" variant="secondary" size="sm" onClick={() => bulk('show')} disabled={!canShow}>Show</Button>
          <Button type="button" variant="secondary" size="sm" onClick={() => bulk('hide')} disabled={!canHide}>Hide</Button>
          <Button type="button" variant="secondary" size="sm" onClick={() => setBulkDeal(true)}>Put on deal</Button>
          <Button type="button" variant="destructive" size="sm" onClick={() => bulk('delete')}>Delete</Button>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-stack-md">
          <ToggleGroup
            type="single"
            aria-label="Listing status"
            className="max-w-full justify-start overflow-x-auto"
            value={tab}
            onValueChange={(v) => {
              if (!v) return;
              setTab(v as Status | 'ALL');
              setPage(1);
            }}
          >
            {STATUS_TABS.map((t) => (
              <ToggleGroupItem key={t.key} value={t.key}>
                {t.label}
                {counts.data && <span className="text-fg-muted tabular-nums">{counts.data[t.key]}</span>}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <form
            role="search"
            className="w-full max-w-xs"
            onSubmit={(e) => {
              e.preventDefault();
              applySearch(search.trim());
            }}
          >
            <SearchInput
              aria-label="Search listings"
              placeholder="Search listings"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                if (!e.target.value) {
                  applySearch('');
                  if (params.has('q')) setParams({}, { replace: true });
                }
              }}
              onBlur={() => applySearch(search.trim())}
            />
          </form>
        </div>
      )}

      {loading ? (
        <div role="status" aria-label="Loading listings" className="flex flex-col gap-stack-sm">
          {Array.from({ length: Math.min(pageSize, 6) }, (_, i) => <Skeleton key={i} className="h-14" />)}
        </div>
      ) : rows.length === 0 ? (
        <EmptyState
          icon={<PackageIcon />}
          title={filtered ? 'No listings match' : 'No listings yet'}
          action={
            filtered ? (
              <Button type="button" variant="secondary" onClick={() => { setSearch(''); setAppliedSearch(''); setTab('ALL'); setPage(1); }}>Clear filters</Button>
            ) : (
              <Button asChild><Link to={`${productsBasePath}/new`}><PlusIcon aria-hidden />Create your first listing</Link></Button>
            )
          }
        >
          {filtered ? 'Try another status or search.' : 'Listings you create show up here, with their views and inquiries.'}
        </EmptyState>
      ) : (
        <Table>
          <caption className="sr-only">Your listings</caption>
          <TableHeader>
            <TableRow>
              <TableHead>
                <Checkbox
                  aria-label="Select all rows"
                  checked={allOnPage ? true : someOnPage ? 'indeterminate' : false}
                  onCheckedChange={() => setSelected(allOnPage ? new Set() : new Set(rows.map((l) => l.id)))}
                />
              </TableHead>
              {sortHeader('name', 'Listing')}
              {sortHeader('status', 'Status', 'max-sm:hidden')}
              {sortHeader('price', 'Price')}
              {sortHeader('views', 'Views', 'max-lg:hidden')}
              {sortHeader('inquiries', 'Inquiries', 'max-lg:hidden')}
              {sortHeader('posted', 'Posted', 'max-xl:hidden')}
              <TableHead><span className="sr-only">Actions</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((l) => {
                    const busy = busyIds.has(l.id);
                    const rejected = publishErrors[l.id];
                    const blockers = rejected ?? (l.compliance?.compliant === false ? l.compliance.problems : []);
                    const thumb = firstImage(l);
                    const place = formatLocation([l.city, l.state], l.country);
                    const posted = postedAgo(l.publishedAt ?? l.updatedAt);
                    const onDeal = liveDeal(l);
                    const menu: RowMenuItem[] =
                      l.status === 'REMOVED'
                        ? [{ label: 'Removed by admin. Contact support', onSelect: () => {}, disabled: true }]
                        : [
                            { label: 'Edit', onSelect: () => navigate(`${productsBasePath}/${l.id}`) },
                            ...(l.priceType === 'FIXED'
                              ? [{ label: onDeal ? 'Edit deal' : 'Put on deal', onSelect: () => setDealFor(l), disabled: busy }]
                              : []),
                            ...(l.status === 'PUBLISHED'
                              ? [{ label: 'View on marketplace', onSelect: () => window.open(listingPath(l), '_blank', 'noopener') }]
                              : []),
                            l.status === 'PUBLISHED'
                              ? { label: 'Hide listing', onSelect: () => one(hide, l), disabled: busy }
                              : {
                                  label: l.status === 'HIDDEN' ? 'Unhide' : 'Publish',
                                  onSelect: () => one(publish, l),
                                  disabled: busy || blockers.length > 0,
                                },
                            { label: 'Delete', danger: true, onSelect: () => {
                              if (window.confirm(`Delete "${l.name}"? This cannot be undone.`)) void one(remove, l);
                            }, disabled: busy },
                          ];

              return (
                <TableRow key={l.id} data-state={selected.has(l.id) ? 'selected' : undefined} aria-busy={busy || undefined}>
                  <TableCell>
                    <Checkbox aria-label={`Select ${l.name}`} checked={selected.has(l.id)} onCheckedChange={() => toggle(l.id)} />
                  </TableCell>
                  <TableCell>
                    <div className="flex items-start gap-stack-sm whitespace-normal">
                      {thumb ? (
                        <img src={thumb} alt="" className="size-control-lg shrink-0 rounded-sm object-cover max-sm:hidden" onError={imageFallback(PRODUCT_PLACEHOLDER)} />
                      ) : (
                        <span aria-hidden title="No photo" className="size-control-lg shrink-0 rounded-sm bg-surface-hover max-sm:hidden" />
                      )}
                      <div className="min-w-32">
                        <Link to={`${productsBasePath}/${l.id}`} className="line-clamp-2 type-label hover:underline">{l.name}</Link>
                        <span className="block type-caption text-fg-muted max-sm:hidden">
                          {[l.condition?.toLowerCase(), l.category?.name ?? 'No category', place].filter(Boolean).join(' · ')}
                        </span>
                        {blockers.length > 0 && l.status !== 'PUBLISHED' && (
                          <div className="type-caption text-warning-text">
                            {rejected && <strong>Publish failed:</strong>}
                            <ul>{blockers.map((problem) => <li key={problem}>{problem}</li>)}</ul>
                          </div>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="max-sm:hidden"><Badge variant={STATUS_BADGE[l.status].tone}>{STATUS_BADGE[l.status].label}</Badge></TableCell>
                  <TableCell className="tabular-nums">
                    {priceLabel(l)}
                    {onDeal && <span className="block type-caption text-success-text">On deal, was {fmtNaira(l.compareAtPrice!)}</span>}
                  </TableCell>
                  <TableCell className="tabular-nums max-lg:hidden">{l.viewCount.toLocaleString('en-NG')}</TableCell>
                  <TableCell className="tabular-nums max-lg:hidden">{l.inquiryCount.toLocaleString('en-NG')}</TableCell>
                  <TableCell className="max-xl:hidden">{posted ?? '—'}</TableCell>
                  <TableCell className="text-right"><RowMenu items={menu} label={`Actions for ${l.name}`} /></TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}

      {total > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-stack-md">
          <span className="type-body-sm text-fg-muted tabular-nums">{from}–{to} of {total.toLocaleString('en-NG')}</span>
          <nav aria-label="Table pages" className="flex items-center gap-1">
            <Button type="button" variant="ghost" size="icon-sm" aria-label="Previous page" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
              <ChevronLeftIcon aria-hidden />
            </Button>
            {pageList(page, totalPages).map((p, i) =>
              p === 'gap' ? (
                <span key={`gap-${i}`} aria-hidden className="text-fg-muted">…</span>
              ) : (
                <Button key={p} type="button" variant={p === page ? 'secondary' : 'ghost'} size="icon-sm" aria-label={`Page ${p}`} aria-current={p === page ? 'page' : undefined} onClick={() => setPage(p)}>
                  {p}
                </Button>
              ),
            )}
            <Button type="button" variant="ghost" size="icon-sm" aria-label="Next page" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
              <ChevronRightIcon aria-hidden />
            </Button>
          </nav>
          <div className="flex items-center gap-stack-sm type-body-sm text-fg-muted">
            <span>Rows</span>
            <Select value={String(pageSize)} onValueChange={(v) => { if (!v) return; setPageSize(Number(v)); setPage(1); }}>
              <SelectTrigger aria-label="Rows per page"><SelectValue /></SelectTrigger>
              <SelectContent>{PAGE_SIZES.map((n) => <SelectItem key={n} value={String(n)}>{n}</SelectItem>)}</SelectContent>
            </Select>
          </div>
        </div>
      )}

      {bulkDeal && (
        <BulkDealModal
          listings={listings.filter((l) => selected.has(l.id) && l.status !== 'REMOVED')}
          onClose={() => setBulkDeal(false)}
          onDone={() => {
            setBulkDeal(false);
            setSelected(new Set());
            void load();
          }}
        />
      )}

      {dealFor && (
        <DealModal
          listing={dealFor}
          onClose={() => setDealFor(null)}
          onSaved={() => {
            setDealFor(null);
            void load();
          }}
        />
      )}
    </div>
  );
}
