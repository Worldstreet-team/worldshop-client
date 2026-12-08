import { useActionState, useState } from 'react';
import { Link2Icon } from '@worldstreet/icons';
import { Dialog } from '@/components/app/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import { rules } from '@ws/config/marketplace-rules';
import { reportListing, type ReportState } from '@ws/features/listing-detail/report-action';
import { REPORT_REASONS, REPORT_THANKS } from '@ws/lib/copy/listing';
import { t } from '@/shared/i18n';

export type ShareData = { url: string; title: string; text: string };

/** Where the phone has no share sheet of its own. WhatsApp leads: it's how listings get passed around. */
export function ShareDialog({ share, onClose }: { share: ShareData; onClose: () => void }) {
  const [copied, setCopied] = useState(false);
  const { url, title, text } = share;
  const message = `${text} ${url}`;
  const targets = [
    { label: 'WhatsApp', href: `https://wa.me/?text=${encodeURIComponent(message)}` },
    { label: 'Telegram', href: `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}` },
    { label: 'X', href: `https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}` },
    { label: t('Text message'), href: `sms:?body=${encodeURIComponent(message)}` },
  ];

  return (
    <Dialog title={t('Share this listing')} onClose={onClose}>
      <p className="type-body-sm text-fg-muted">{title}</p>
      <div className="flex flex-wrap gap-stack-sm">
        <Button
          type="button"
          variant="secondary"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(url);
              setCopied(true);
            } catch {
              setCopied(false);
            }
          }}
        >
          <Link2Icon />
          {copied ? t('Link copied') : t('Copy link')}
        </Button>
        {targets.map((target) => (
          <Button key={target.label} asChild variant="secondary">
            <a href={target.href} target="_blank" rel="noopener noreferrer">
              {target.label}
              <span className="sr-only"> {t('(opens in a new tab)')}</span>
            </a>
          </Button>
        ))}
      </div>
      <span className="sr-only" role="status">{copied ? t('Link copied') : ''}</span>
    </Dialog>
  );
}

export function ReportDialog({ listingId, title, onClose }: { listingId: string; title: string; onClose: () => void }) {
  const [state, action, pending] = useActionState<ReportState, FormData>(reportListing, { status: 'idle' });
  const [reason, setReason] = useState('');
  const [details, setDetails] = useState('');
  const error = state.status === 'error' ? state : null;

  return (
    <Dialog title={t('Report this listing')} onClose={onClose}>
      {state.status === 'sent' ? (
        <div role="status" className="flex flex-col items-start gap-stack-md">
          <p className="type-body-sm">{REPORT_THANKS}</p>
          <Button type="button" onClick={onClose}>{t('Done')}</Button>
        </div>
      ) : (
        <form action={action} noValidate className="flex flex-col gap-stack-lg">
          <p className="type-body-sm text-fg-muted">{title}</p>
          <input type="hidden" name="listing" value={listingId} />
          <div className="flex flex-col gap-stack-sm">
            <p id="report-reason" className="type-label">{t('What’s wrong?')}</p>
            <RadioGroup name="reason" value={reason} onValueChange={setReason} aria-labelledby="report-reason" aria-invalid={error?.field === 'reason' || undefined}>
              {REPORT_REASONS.map((r) => (
                <div key={r.id} className="flex items-start gap-stack-sm">
                  <RadioGroupItem id={`report-${r.id}`} value={r.id} />
                  <Label htmlFor={`report-${r.id}`} className="flex flex-col items-start gap-1">
                    {r.label}
                    {'hint' in r && <span className="type-caption text-fg-muted">{r.hint}</span>}
                  </Label>
                </div>
              ))}
            </RadioGroup>
            {error?.field === 'reason' && <p role="alert" className="type-caption text-error-text">{error.message}</p>}
          </div>
          <div className="flex flex-col gap-stack-xs">
            <Label htmlFor="report-details">{t('Details (optional)')}</Label>
            <Textarea
              id="report-details"
              name="details"
              rows={3}
              maxLength={rules.moderation.reportDetailsMax}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              aria-invalid={error?.field === 'details' || undefined}
            />
            {error?.field === 'details' && <p role="alert" className="type-caption text-error-text">{error.message}</p>}
          </div>
          {error?.field === 'form' && <p role="alert" className="type-caption text-error-text">{error.message}</p>}
          <div className="flex justify-end gap-stack-sm">
            <Button type="button" variant="ghost" onClick={onClose}>{t('Cancel')}</Button>
            <Button type="submit" disabled={pending}>{pending ? t('Sending…') : t('Send report')}</Button>
          </div>
        </form>
      )}
    </Dialog>
  );
}
