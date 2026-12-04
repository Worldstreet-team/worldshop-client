import { useId, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@clerk/clerk-react';
import { Alert } from '@/components/app/alert';
import { Dialog } from '@/components/app/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import {
  reportService,
  REASONS_BY_TARGET,
  type ReportTargetType,
  type ReportReason,
} from '@/features/reports/api';
import { useUIStore } from '@/shared/store/uiStore';
import { toApiError } from '@/shared/lib/api';

/**
 * Report a listing, store or review.
 *
 * Deliberately understated — a prominent "Report" button next to every listing
 * invites idle clicking, and the queue is ranked by how many distinct people
 * flag a thing, so noise directly degrades the signal an admin works from.
 *
 * Two outcomes are not errors and are not worded as such:
 *   - **409** means you already reported this. That is the dedupe guard working;
 *     one person cannot inflate the count.
 *   - **401** means sign in first, so we send them to login rather than failing.
 */

const errMessage = (err: unknown, fallback: string) => {
  const e = toApiError(err, fallback);
  const fieldError = e.errors && Object.values(e.errors)[0];
  return fieldError || e.message;
};
const errStatus = (err: unknown) => toApiError(err, '').statusCode;

export default function ReportButton({
  targetType,
  targetId,
  label = 'Report',
  targetName,
}: {
  targetType: ReportTargetType;
  targetId: string;
  label?: string;
  /** Shown in the dialog so it is obvious what is being reported. */
  targetName?: string;
}) {
  const id = useId();
  const { isSignedIn } = useAuth();
  const navigate = useNavigate();
  const addToast = useUIStore((s) => s.addToast);

  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<ReportReason | ''>('');
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const reasons = REASONS_BY_TARGET[targetType];
  const noun = targetType.toLowerCase();

  const openDialog = () => {
    if (!isSignedIn) {
      navigate(`/auth/login?returnUrl=${encodeURIComponent(window.location.pathname)}`);
      return;
    }
    setOpen(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason) {
      setError('Choose a reason.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await reportService.create({
        targetType,
        targetId,
        reason,
        details: details.trim() || undefined,
      });
      setDone(true);
      addToast({ type: 'success', message: 'Thanks — our team will review this.' });
    } catch (err: unknown) {
      // Already reported is the dedupe guard working, not a failure.
      if (errStatus(err) === 409) {
        setDone(true);
        addToast({ type: 'info', message: 'You have already reported this — our team is looking at it.' });
      } else {
        setError(errMessage(err, 'Could not submit your report'));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const close = () => {
    setOpen(false);
    setError(null);
    if (done) {
      setReason('');
      setDetails('');
    }
  };

  return (
    <>
      <Button type="button" variant="link" size="sm" onClick={openDialog}>
        {label}
      </Button>

      {open && (
        <Dialog title={done ? 'Report received' : `Report this ${noun}`} onClose={close}>
          {done ? (
            <>
              <p className="type-body-sm text-fg-secondary">
                Thanks for flagging this. Our team reviews reports and takes
                action where needed — we will not always be able to tell you
                the outcome.
              </p>
              <Button type="button" className="self-end" onClick={close}>Close</Button>
            </>
          ) : (
            <form onSubmit={submit} className="flex flex-col gap-stack-md">
              {targetName && <p className="type-caption text-fg-muted">{targetName}</p>}
              {error && <Alert tone="error">{error}</Alert>}

              <fieldset className="flex flex-col gap-stack-sm">
                <legend className="mb-stack-sm type-label">What is wrong with it?</legend>
                <RadioGroup value={reason} onValueChange={(v) => setReason(v as ReportReason)}>
                  {reasons.map((r) => (
                    <div key={r.value} className="flex items-center gap-stack-sm">
                      <RadioGroupItem id={`${id}-${r.value}`} value={r.value} />
                      <Label htmlFor={`${id}-${r.value}`}>{r.label}</Label>
                    </div>
                  ))}
                </RadioGroup>
              </fieldset>

              <Textarea
                rows={3}
                aria-label="More detail (optional)"
                placeholder="Anything else that would help us look into it (optional)"
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                maxLength={1000}
              />

              <p className="type-caption text-fg-muted">
                Reports are not anonymous to WorldStore, but the seller is not
                told who reported them.
              </p>

              <div className="flex justify-end gap-stack-sm">
                <Button type="button" variant="ghost" onClick={close}>Cancel</Button>
                <Button type="submit" disabled={submitting}>{submitting ? 'Submitting…' : 'Submit report'}</Button>
              </div>
            </form>
          )}
        </Dialog>
      )}
    </>
  );
}
