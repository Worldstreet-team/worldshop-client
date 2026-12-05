import { InfoIcon, WarningIcon } from '@worldstreet/icons';
import { Button } from '@/components/ui/button';
import type { VendorDashboard } from '@/features/stores/api';
import { cn } from '@/lib/utils';
import { usePay } from './usePay';

const TONE = {
  critical: 'bg-error-bg-subtle text-error-text',
  warning: 'bg-warning-bg-subtle text-warning-text',
  info: 'bg-info-bg-subtle text-info-text',
};

/** What needs doing, most urgent first, each with the one action that settles it. */
export function Alerts({ data }: { data: VendorDashboard }) {
  const pay = usePay(data);
  if (!data.alerts.length) return null;
  return (
    <ul className="flex flex-col gap-stack-xs">
      {data.alerts.map((alert) => {
        const Icon = alert.severity === 'info' ? InfoIcon : WarningIcon;
        return (
          <li key={alert.type} role={alert.severity === 'critical' ? 'alert' : 'status'} className={cn('flex flex-wrap items-center justify-between gap-stack-sm rounded-control p-card-sm type-body-sm', TONE[alert.severity])}>
            <span className="flex gap-icon-gap">
              <Icon aria-hidden className="mt-0.5 size-icon-sm shrink-0" />
              {alert.message}
            </span>
            {pay.needsPayment && ['ACTIVATE', 'PAYMENT_FAILED', 'EXPIRED'].includes(alert.type) && (
              <Button type="button" size="sm" disabled={pay.busy} onClick={pay.activate}>{pay.busy ? 'Processing…' : `Pay ${pay.dueShort}`}</Button>
            )}
            {pay.canResume && alert.type === 'CANCELLED' && (
              <Button type="button" size="sm" disabled={pay.busy} onClick={pay.resume}>Turn auto-renew back on</Button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
