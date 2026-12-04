import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { HierarchySquare as TreeIcon, Users as UsersIcon, Shop as ShopIcon } from 'reicon-react';
import {
  adminReportService,
  ACTIONS_BY_TARGET,
  type AdminReportStats,
  type AdminQueueEntry,
  type ReportAdminAction,
} from '@/features/reports/api';
import { useUIStore } from '@/shared/store/uiStore';
import { toApiError } from '@/shared/lib/api';
import { Alert } from '@/components/app/alert';
import { Page, PageHead } from '@/components/app/page';
import { Skeleton } from '@/components/app/skeleton';
import { Stat, Stats } from '@/components/app/stat';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

/**
 * Admin dashboard.
 *
 * The old one led with Total Orders and Total Revenue — numbers from a model
 * where the platform sat inside every sale. Nothing is transacted on the
 * platform now, so the admin's actual job is moderation: what has been
 * reported, and what needs a decision. The report queue is that work, and this
 * page is its front door.
 */

export default function AdminDashboard() {
  const addToast = useUIStore((s) => s.addToast);
  const [stats, setStats] = useState<AdminReportStats | null>(null);
  const [queue, setQueue] = useState<AdminQueueEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // The queue key of the row whose request is in flight, so one slow action
  // does not lock every row's buttons.
  const [acting, setActing] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [statsRes, queueRes] = await Promise.all([
        adminReportService.stats(),
        adminReportService.queue(),
      ]);
      setStats(statsRes.data);
      setQueue(queueRes.data);
      setError(null);
    } catch {
      setError('Could not load moderation stats');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    load().then(() => {
      if (cancelled) return;
    });
    return () => {
      cancelled = true;
    };
  }, [load]);

  const decide = async (
    entry: AdminQueueEntry,
    decision: { kind: 'action'; action: ReportAdminAction; label: string } | { kind: 'dismiss' },
  ) => {
    const verb = decision.kind === 'dismiss' ? 'Dismiss all reports on' : `${decision.label} —`;
    if (!confirm(`${verb} "${entry.label}"?`)) return;

    const key = `${entry.targetType}:${entry.targetId}`;
    setActing(key);
    try {
      // Any one report id will do — the server closes every open report on
      // the target.
      const reportId = entry.reportIds[0];
      if (decision.kind === 'dismiss') {
        await adminReportService.dismiss(reportId);
        addToast({ type: 'success', message: `Dismissed all reports on "${entry.label}".` });
      } else {
        await adminReportService.action(reportId, decision.action);
        addToast({ type: 'success', message: `${decision.label} applied to "${entry.label}".` });
      }
      await load();
    } catch (err: unknown) {
      addToast({ type: 'error', message: toApiError(err, 'Could not apply that decision').message });
    } finally {
      setActing(null);
    }
  };

  const open = stats?.byStatus.OPEN ?? 0;
  const reviewing = stats?.byStatus.REVIEWING ?? 0;

  return (
    <Page>
      <PageHead>
        <div className="flex flex-col gap-stack-xs">
          <h1 className="type-heading-1">Admin</h1>
          <p className="type-body-sm text-fg-muted">
            Moderation is the job now: nothing is transacted on the platform, so
            de-listing is the only enforcement lever.
          </p>
        </div>
      </PageHead>

      <div className="flex flex-col gap-stack-xl">
        {loading ? (
          <Stats>
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-24" />
            ))}
          </Stats>
        ) : error ? (
          <Alert>{error}</Alert>
        ) : stats && (
          <>
            <Stats>
              <Stat label="Open Reports" value={open} alert={open > 0} />
              <Stat label="Reported Targets" value={stats.openTargets} />
              <Stat label="Being Reviewed" value={reviewing} />
              <Stat label="Resolved" value={(stats.byStatus.ACTIONED ?? 0) + (stats.byStatus.DISMISSED ?? 0)} />
            </Stats>

            {queue.length > 0 ? (
              <section>
                <h2 className="mb-stack-md type-heading-3">Moderation queue</h2>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Target</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Reasons</TableHead>
                        <TableHead className="text-right">Reports</TableHead>
                        <TableHead>Decision</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {queue.map((entry) => {
                        const key = `${entry.targetType}:${entry.targetId}`;
                        const busy = acting !== null;
                        // A since-deleted target has nothing left to action.
                        const gone = entry.targetStatus === 'GONE';
                        return (
                          <TableRow key={key}>
                            <TableCell>
                              {entry.label}
                              <span className="block type-caption text-fg-muted">
                                {entry.targetStatus.toLowerCase()}
                              </span>
                            </TableCell>
                            <TableCell className="text-fg-muted">{entry.targetType.toLowerCase()}</TableCell>
                            <TableCell className="text-fg-muted">{entry.reasons.map((r) => r.toLowerCase()).join(', ')}</TableCell>
                            <TableCell className="text-right"><strong>{entry.reportCount}</strong></TableCell>
                            <TableCell>
                              <div className="flex flex-wrap gap-stack-sm">
                                {!gone && ACTIONS_BY_TARGET[entry.targetType].map((a) => (
                                  <Button
                                    key={a.value}
                                    variant="secondary"
                                    size="sm"
                                    disabled={busy}
                                    onClick={() => decide(entry, { kind: 'action', action: a.value, label: a.label })}
                                  >
                                    {acting === key ? '…' : a.label}
                                  </Button>
                                ))}
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  disabled={busy}
                                  onClick={() => decide(entry, { kind: 'dismiss' })}
                                >
                                  Dismiss
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                <p className="mt-stack-sm type-caption text-fg-muted">
                  A decision closes every open report on that target. Suspending
                  or banning a store or mall also hides its published listings.
                </p>
              </section>
            ) : (
              <p className="type-body-sm text-fg-muted">Nothing in the moderation queue. Quiet is good.</p>
            )}
          </>
        )}

        <section>
          <h2 className="mb-stack-md type-heading-3">Manage</h2>
          <div className="grid gap-stack-grid sm:grid-cols-3">
            <Link to="/admin/categories" className="flex items-center gap-stack-sm rounded-card bg-surface-default p-card-sm hover:bg-surface-hover">
              <TreeIcon aria-hidden className="size-icon-sm" />
              <span className="type-label">Categories &amp; Attributes</span>
            </Link>
            <Link to="/admin/users" className="flex items-center gap-stack-sm rounded-card bg-surface-default p-card-sm hover:bg-surface-hover">
              <UsersIcon aria-hidden className="size-icon-sm" />
              <span className="type-label">Users &amp; Roles</span>
            </Link>
            <Link to="/listings" className="flex items-center gap-stack-sm rounded-card bg-surface-default p-card-sm hover:bg-surface-hover">
              <ShopIcon aria-hidden className="size-icon-sm" />
              <span className="type-label">View Marketplace</span>
            </Link>
          </div>
        </section>
      </div>
    </Page>
  );
}
