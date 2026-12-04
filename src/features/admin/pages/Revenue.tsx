import { useMemo, useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { adminBillingService, usd, type AdminRevenue, type RevenueMonth } from '@/features/admin/billing';
import { toApiError } from '@/shared/lib/api';
import { Alert } from '@/components/app/alert';
import { Page, PageHead } from '@/components/app/page';
import { Skeleton } from '@/components/app/skeleton';
import { Stat, Stats } from '@/components/app/stat';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { cn } from '@/lib/utils';

/**
 * What vendor subscriptions bring in. Every figure is read off the charge
 * records the server keeps for each billing period, stores and malls both.
 */

const RANGES = [6, 12, 24] as const;

const STATUS_LABEL: Record<string, string> = {
  ACTIVE: 'Active',
  GRACE: 'In grace',
  PENDING_PAYMENT: 'Awaiting first payment',
  LAPSED: 'Lapsed',
  CANCELLED: 'Cancelled',
};
const STATUS_ORDER = ['ACTIVE', 'GRACE', 'PENDING_PAYMENT', 'CANCELLED', 'LAPSED'];

const FAILURE_LABEL: Record<string, string> = {
  INSUFFICIENT_BALANCE: 'Insufficient balance',
  UNREACHABLE: 'Wallet unreachable',
  NOT_CONFIGURED: 'Wallet not configured',
  OTHER: 'Wallet error',
};

function monthLabel(key: string, style: 'short' | 'long' = 'short'): string {
  const [y, m] = key.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString('en-US', {
    month: style,
    year: style === 'long' ? 'numeric' : undefined,
    timeZone: 'UTC',
  });
}

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-NG', { year: 'numeric', month: 'short', day: 'numeric' });

/** "+12% on last month", or nothing when there is no last month to compare. */
function delta(now: number, before: number): { text: string; cls: string } | null {
  if (before === 0) return now > 0 ? { text: 'First revenue this month', cls: 'text-gain-text' } : null;
  const pct = Math.round(((now - before) / before) * 100);
  if (pct === 0) return { text: 'Same as last month', cls: '' };
  return { text: `${pct > 0 ? '+' : ''}${pct}% on last month`, cls: pct > 0 ? 'text-gain-text' : 'text-loss-text' };
}

function RevenueChart({ series }: { series: RevenueMonth[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(...series.map((r) => r.storeMinor + r.mallMinor), 0);
  // Round the top of the scale up to a clean figure so the gridlines land on
  // readable amounts.
  const step = max <= 0 ? 1 : 10 ** Math.floor(Math.log10(max));
  const top = max <= 0 ? 10000 : Math.ceil(max / step) * step;
  const ticks = [top, top / 2, 0];

  return (
    <div className="flex gap-stack-sm" onMouseLeave={() => setHover(null)}>
      {/* pb-6 keeps the scale level with the plot, which has the month names under it */}
      <div className="flex h-64 flex-col justify-between pb-6 text-right type-caption text-fg-muted tabular-nums" aria-hidden>
        {ticks.map((t) => (
          <span key={t}>{usd(t)}</span>
        ))}
      </div>
      <div className="flex h-64 min-w-0 flex-1 flex-col" role="img" aria-label="Revenue per month. The table below has the same figures.">
        <div className="relative flex min-h-0 flex-1 gap-1">
          {ticks.map((t) => (
            <span key={t} className="absolute inset-x-0 border-t border-line-subtle" style={{ bottom: `${(t / top) * 100}%` }} aria-hidden />
          ))}
          {series.map((row, i) => {
            const total = row.storeMinor + row.mallMinor;
            return (
              <div
                key={row.month}
                className={cn('relative flex h-full min-w-0 flex-1 items-end justify-center rounded-xs', hover === i && 'bg-surface-hover')}
                onMouseEnter={() => setHover(i)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                tabIndex={0}
                aria-label={`${monthLabel(row.month, 'long')}: ${usd(total)} from ${row.payments} payment(s)`}
              >
                <span className="relative w-3/5 rounded-t-xs bg-chart-1" style={{ height: total ? `max(${(total / top) * 100}%, 3px)` : 0 }} />
                <span className="absolute top-full mt-1 type-caption text-fg-muted">{monthLabel(row.month)}</span>
                {hover === i && (
                  <span
                    className={cn(
                      'absolute top-0 z-1 flex w-max flex-col rounded-panel bg-popover p-card-sm type-caption text-fg shadow-overlay tabular-nums',
                      i > series.length / 2 ? 'right-full' : 'left-full',
                    )}
                    role="tooltip"
                  >
                    <strong>{monthLabel(row.month, 'long')}</strong>
                    <span>{usd(total)} · {row.payments} payment{row.payments === 1 ? '' : 's'}</span>
                    <span>Stores {usd(row.storeMinor)} · Malls {usd(row.mallMinor)}</span>
                    {row.creditMinor > 0 && <span>{usd(row.creditMinor)} paid from store credit</span>}
                  </span>
                )}
              </div>
            );
          })}
        </div>
        <div className="h-6" />
      </div>
    </div>
  );
}

export default function AdminRevenue() {
  const [months, setMonths] = useState<(typeof RANGES)[number]>(12);
  // The previous range stays on screen, dimmed, while the next one loads.
  const query = useQuery({
    queryKey: ['admin', 'revenue', months],
    queryFn: () => adminBillingService.getRevenue(months),
    placeholderData: keepPreviousData,
  });
  const data: AdminRevenue | undefined = query.data;
  const loading = query.isFetching;
  const error = query.error ? toApiError(query.error, 'Could not load revenue').message : null;

  const change = useMemo(
    () => (data ? delta(data.totals.thisMonthMinor, data.totals.lastMonthMinor) : null),
    [data],
  );

  return (
    <Page>
      <PageHead>
        <h1 className="type-heading-1">Revenue</h1>
        <ToggleGroup
          type="single"
          aria-label="Range"
          value={String(months)}
          // a single toggle group clears on a second press; one range always applies
          onValueChange={(v) => v && setMonths(Number(v) as (typeof RANGES)[number])}
        >
          {RANGES.map((r) => (
            <ToggleGroupItem key={r} value={String(r)}>
              {r} months
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </PageHead>

      {error ? (
        <Alert>{error}</Alert>
      ) : loading && !data ? (
        <Stats>
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </Stats>
      ) : data && (
        <div className={cn('flex flex-col gap-stack-xl', loading && 'opacity-dim')}>
          <Stats>
            <Stat label="This month" value={usd(data.totals.thisMonthMinor)} note={change?.text} noteClassName={change?.cls} />
            <Stat label="Monthly recurring" value={usd(data.totals.monthlyRecurringMinor)} note="From subscriptions set to renew" />
            <Stat
              label="All time"
              value={usd(data.totals.allTimeMinor)}
              note={
                <>
                  {data.totals.allTimePayments} payment{data.totals.allTimePayments === 1 ? '' : 's'}
                  {data.totals.allTimeCreditMinor > 0 && ` · ${usd(data.totals.allTimeCreditMinor)} from store credit`}
                </>
              }
            />
            <Stat label="Failed payments" value={data.totals.failedLast30Days} alert={data.totals.failedLast30Days > 0} note="Last 30 days" />
          </Stats>

          <section>
            <h2 className="mb-stack-md type-heading-3">Revenue by month</h2>
            <RevenueChart series={data.series} />
            <details className="mt-stack-md">
              <summary className="cursor-pointer type-label text-fg-muted">Show as a table</summary>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Month</TableHead>
                      <TableHead className="text-right">Stores</TableHead>
                      <TableHead className="text-right">Malls</TableHead>
                      <TableHead className="text-right">From credit</TableHead>
                      <TableHead className="text-right">Payments</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {[...data.series].reverse().map((r) => (
                      <TableRow key={r.month}>
                        <TableCell>{monthLabel(r.month, 'long')}</TableCell>
                        <TableCell className="text-right">{usd(r.storeMinor)}</TableCell>
                        <TableCell className="text-right">{usd(r.mallMinor)}</TableCell>
                        <TableCell className="text-right">{usd(r.creditMinor)}</TableCell>
                        <TableCell className="text-right">{r.payments}</TableCell>
                        <TableCell className="text-right font-semibold">{usd(r.storeMinor + r.mallMinor)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
            </details>
          </section>

          <section>
            <h2 className="mb-stack-md type-heading-3">Subscriptions</h2>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Stores</TableHead>
                    <TableHead className="text-right">Malls</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {STATUS_ORDER.map((s) => (
                    <TableRow key={s}>
                      <TableCell>{STATUS_LABEL[s]}</TableCell>
                      <TableCell className="text-right">{data.subscriptions.stores[s] ?? 0}</TableCell>
                      <TableCell className="text-right">{data.subscriptions.malls[s] ?? 0}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
          </section>

          <section>
            <h2 className="mb-stack-md type-heading-3">Recent payments</h2>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Vendor</TableHead>
                    <TableHead>Plan</TableHead>
                    <TableHead>Period</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.recent.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6}>
                        <p className="p-card text-center type-body-sm text-fg-muted">
                          No payments yet.
                        </p>
                      </TableCell>
                    </TableRow>
                  ) : data.recent.map((p) => (
                    <TableRow key={`${p.kind}-${p.id}`}>
                      <TableCell>
                        <div className="font-semibold">{p.name}</div>
                        <div className="type-caption text-fg-muted">{p.kind === 'MALL' ? 'Mall' : 'Store'}</div>
                      </TableCell>
                      <TableCell>{p.plan}</TableCell>
                      <TableCell>{formatDate(p.periodStart)} to {formatDate(p.periodEnd)}</TableCell>
                      <TableCell>
                        {p.status === 'PAID' ? (
                          <Badge variant="success">Paid</Badge>
                        ) : (
                          <>
                            <Badge variant="destructive">Failed</Badge>
                            <div className="mt-1 type-caption text-fg-muted">
                              {FAILURE_LABEL[p.failureCode ?? 'OTHER'] ?? p.failureCode}
                              {p.attempts > 1 && ` · ${p.attempts} attempts`}
                            </div>
                          </>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        {usd(p.amountMinor)}
                        {p.status === 'PAID' && p.creditMinor > 0 && (
                          <div className="type-caption text-fg-muted">{usd(p.creditMinor)} credit</div>
                        )}
                      </TableCell>
                      <TableCell>{formatDate(p.at)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
          </section>
        </div>
      )}
    </Page>
  );
}
